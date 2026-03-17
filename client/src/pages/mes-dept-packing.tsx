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
import { insertProductionLogSchema, type WorkOrder, type ProductionLog, type JobCard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight,
  Package,
  History,
  FileText,
  CheckCircle2,
  Printer,
  ClipboardList,
  AlertCircle,
  Truck,
  Box,
  Plus,
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { KPICard } from "@/components/kpi-card";
import { format } from "date-fns";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { DeptSwitcher } from "@/components/dept-switcher";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";

export default function PackingDeptPage() {
  const { toast } = useToast();
  const [selectedShift, setSelectedShift] = useState("Morning");
  const today = new Date();

  const { data: workOrders, isLoading: isLoadingWOs } = useQuery<WorkOrder[]>({
    queryKey: ["/api/mes/work-orders/by-dept/PACKAGING_DISPATCH"],
  });

  const { data: comingIn, isLoading: isLoadingComingIn } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/PACKAGING_DISPATCH/coming-in"],
  });

  const { data: logs } = useQuery<ProductionLog[]>({
    queryKey: ["/api/mes/production-logs", { stageType: "PACKAGING_DISPATCH", date: format(today, "yyyy-MM-dd") }],
  });

  // KPI Calculations
  const packingLogs = logs || [];
  const packagesCompleted = packingLogs.length;
  const totalNetWeight = packingLogs.reduce((acc, log) => acc + (Number((log.operationData as any)?.netWeightKg) || 0), 0);
  const totalProduced = packingLogs.reduce((acc, log) => acc + (log.producedQuantity || 0), 0);
  const totalRejects = packingLogs.reduce((acc, log) => acc + (log.rejectedQuantity || 0), 0);
  const rejectRate = totalProduced > 0 ? ((totalRejects / (totalProduced + totalRejects)) * 100).toFixed(1) : "0";
  const dispatchLots = new Set(packingLogs.map(log => (log.operationData as any)?.dispatchLotNumber).filter(Boolean)).size;

  const handoffMutation = useMutation({
    mutationFn: async ({ jobCardId, quantity }: { jobCardId: string; quantity: number }) => {
      const res = await apiRequest("POST", `/api/mes/job-cards/${jobCardId}/handoff`, {
        toStageType: "FINISHED_GOODS",
        quantity,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/PACKAGING_DISPATCH/coming-in"] });
      toast({ title: "Success", description: "Pieces issued to Finished Goods" });
    },
  });

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Packing & Dispatch Department</h1>
            <p className="text-muted-foreground text-sm">
              Final packaging, TC verification & dispatch logistics
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="packing" />
          <Select value={selectedShift} onValueChange={setSelectedShift}>
            <SelectTrigger className="w-40 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Morning">Morning Shift</SelectItem>
              <SelectItem value="Afternoon">Afternoon Shift</SelectItem>
              <SelectItem value="Night">Night Shift</SelectItem>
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
        <KPICard
          title="Packages Completed"
          value={packagesCompleted.toString()}
          icon={Box}
        />
        <KPICard
          title="Total Net Weight"
          value={`${totalNetWeight.toLocaleString()} KG`}
          icon={Package}
        />
        <KPICard
          title="Final Reject %"
          value={`${rejectRate}%`}
          icon={AlertCircle}
          color={Number(rejectRate) > 1 ? "destructive" : "default"}
        />
        <KPICard
          title="Dispatch Lots"
          value={dispatchLots.toString()}
          icon={Truck}
        />
      </div>

      {/* Row 2: Test Certificate Status Panel */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader className="flex flex-row items-center justify-between gap-1">
          <div>
            <CardTitle className="text-lg">Test Certificate (TC) Status</CardTitle>
            <p className="text-sm text-muted-foreground">Verification status of documents required for shipment</p>
          </div>
          <Badge className="bg-green-100 text-green-800 border-green-200">READY TO PRINT</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Heat No</TableHead>
                <TableHead>TC No</TableHead>
                <TableHead>TC Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.map((wo) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-mono font-medium">{wo.jobCardNumber}</TableCell>
                  <TableCell>{wo.productName}</TableCell>
                  <TableCell>{(wo as any).customerName || "N/A"}</TableCell>
                  <TableCell className="font-mono text-xs">{(wo as any).heatNumber || "N/A"}</TableCell>
                  <TableCell className="font-mono text-xs">TC-{(wo.id).substring(0, 8)}</TableCell>
                  <TableCell>
                    <Badge className="bg-green-100 text-green-800">APPROVED</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" data-testid={`button-print-tc-${wo.id}`}>
                      <Printer className="w-3 h-3 mr-1" /> Print TC
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!workOrders || workOrders.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No active work orders with TC data
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 3: Pieces Available for Packing */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pieces Available for Packing</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Qty Available</TableHead>
                <TableHead>Packaging Spec</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comingIn?.map((handoff) => (
                <TableRow key={handoff.id}>
                  <TableCell className="font-mono font-bold">{handoff.jobCardNumber}</TableCell>
                  <TableCell>{handoff.productName}</TableCell>
                  <TableCell>{handoff.customerName || "N/A"}</TableCell>
                  <TableCell className="font-bold text-primary">{handoff.quantity} PCS</TableCell>
                  <TableCell className="text-xs">{(handoff as any).packagingSpec || "STANDARD"}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" data-testid={`button-create-packing-wo-${handoff.id}`}>
                      Create Packing WO
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!comingIn || comingIn.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No pending pieces from prior stages
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 4: Active Packing WOs - Wizard Style */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="flex flex-row items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Active Packing Sessions</CardTitle>
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Package Creation Wizard</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workOrders?.filter(wo => wo.status === 'IN_PROGRESS').map((wo) => (
              <div key={wo.id} className="p-4 bg-background rounded-lg border border-primary/20 space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">{wo.jobCardNumber}</p>
                  <Badge className="bg-primary/10 text-primary border-primary/20">ACTIVE</Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Pcs in WO</span>
                    <span className="font-bold">{wo.producedQuantity || 0} / {wo.targetQuantity}</span>
                  </div>
                  <Progress value={((wo.producedQuantity || 0) / wo.targetQuantity) * 100} className="h-1.5" />
                </div>
                <div className="flex justify-between items-center pt-2">
                  <PackingLogDialog workOrder={wo} />
                  {wo.producedQuantity && wo.producedQuantity > 0 && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8"
                      onClick={() => handoffMutation.mutate({ jobCardId: wo.jobCardId, quantity: wo.producedQuantity || 0 })}
                      disabled={handoffMutation.isPending}
                      data-testid={`button-issue-fg-${wo.id}`}
                    >
                      Issue to FG <ArrowRight className="ml-1 w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {(!workOrders || workOrders.filter(wo => wo.status === 'IN_PROGRESS').length === 0) && (
              <div className="md:col-span-2 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-muted-foreground p-8">
                <Box className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">No active packing sessions. Start a WO from available pieces.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <DeptProcessPlanCard stageType="PACKAGING_DISPATCH" deptLabel="Packing" />
    </div>
  );
}

function PackingLogDialog({ workOrder }: { workOrder: WorkOrder }) {
  const [open, setOpen] = useState(false);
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
        packageNumber: "",
        dispatchLotNumber: "",
        packagingType: "WOODEN_BOX",
        netWeightKg: 0,
        grossWeightKg: 0,
        tcVerified: true,
        markingVerified: true,
      }
    }
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/production-logs", "/api/mes/work-orders"],
  });

  return (
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-8" data-testid={`button-add-log-${workOrder.id}`}>
          <Plus className="w-3 h-3 mr-1" /> Add Pack Log
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Packing & Dispatch Log - {workOrder.jobCardNumber}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => {
            submitWithGuard(workOrder.id, data);
            setOpen(false);
            form.reset();
          })} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="producedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pcs Packed</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.netWeightKg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Net Weight (KG)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="operationData.packageNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Package #</FormLabel>
                    <FormControl>
                      <Input placeholder="BOX-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.dispatchLotNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dispatch Lot #</FormLabel>
                    <FormControl>
                      <Input placeholder="LOT-24-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="operationData.packagingType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Packaging Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="WOODEN_BOX">Wooden Box</SelectItem>
                      <SelectItem value="STEEL_BIN">Steel Bin</SelectItem>
                      <SelectItem value="PALLET">Pallet</SelectItem>
                      <SelectItem value="CARTON">Carton</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-6 pt-2">
              <FormField
                control={form.control}
                name="operationData.tcVerified"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">TC Verified</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.markingVerified"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Marking OK</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <WIProcessParamsPanel
              productId={workOrder.product_id || (workOrder as any).productId}
              stageType="PACKAGING_DISPATCH"
              jobCardNumber={(workOrder as any).jobCardNumber}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="submit" disabled={logPending} className="w-full">
                {logPending ? "Saving..." : "Save Log & Complete Package"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
    <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} />
    </>
  );
}

