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
import { insertProductionLogSchema, insertWorkOrderSchema, type ProductionLog, type WorkOrder } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight,
  Stamp,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  HardHat,
  Eye,
  Settings,
  History,
  FileText,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { KPICard } from "@/components/kpi-card";
import { RaiseNCRDialog } from "@/components/raise-ncr-dialog";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { DeptSwitcher } from "@/components/dept-switcher";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";

export default function PunchingDeptPage() {
  const { toast } = useToast();
  const [selectedShift, setSelectedShift] = useState("Morning");
  const today = new Date();

  // Queries
  const { data: workOrders, isLoading: isLoadingWOs } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/INSPECTION"],
  });

  const { data: comingIn, isLoading: isLoadingComingIn } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/INSPECTION/coming-in"],
  });

  const { data: logs } = useQuery<ProductionLog[]>({
    queryKey: ["/api/mes/production-logs", { stageType: "INSPECTION", date: format(today, "yyyy-MM-dd") }],
  });

  // KPI Calculations
  const inspectionLogs = logs || [];
  const piecesInspected = inspectionLogs.reduce((acc, log) => acc + (log.producedQuantity || 0), 0);
  const hardnessTestsDone = inspectionLogs.reduce((acc, log) => acc + (Number((log.operationData as any)?.hardnessSampleCount) || 0), 0);
  
  const totalRejects = inspectionLogs.reduce((acc, log) => acc + (log.scrapQuantity || 0), 0);
  const visualRejectPct = piecesInspected + totalRejects > 0 
    ? ((totalRejects / (piecesInspected + totalRejects)) * 100).toFixed(1) 
    : "0";

  const totalHardnessRejects = inspectionLogs.reduce((acc, log) => acc + (Number((log.operationData as any)?.hardnessRejects) || 0), 0);
  const hardnessRejectPct = hardnessTestsDone > 0
    ? ((totalHardnessRejects / hardnessTestsDone) * 100).toFixed(1)
    : "0";

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Stamp className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Punching & ID Department</h1>
            <p className="text-muted-foreground text-sm">
              Part identification, stamping & final stage inspection • {format(today, "EEEE, dd MMMM yyyy")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="punching" />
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
          <Button variant="outline" size="sm" asChild className="h-9" data-testid="link-production-head">
            <Link href="/mes/production-head">
              Production Head View <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Row 1: KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Pieces Inspected"
          value={piecesInspected.toString()}
          icon={CheckCircle2}
          subtitle="Total pieces processed today"
          testId="text-kpi-stamped"
        />
        <KPICard
          title="Hardness Tests Done"
          value={hardnessTestsDone.toString()}
          icon={HardHat}
          subtitle="Total hardness samples tested"
          testId="text-kpi-hardness-tests"
        />
        <KPICard
          title="Visual Reject %"
          value={`${visualRejectPct}%`}
          icon={AlertCircle}
          subtitle="Visual & dimensional rejects"
          testId="text-kpi-visual-reject"
        />
        <KPICard
          title="Hardness Reject %"
          value={`${hardnessRejectPct}%`}
          icon={AlertCircle}
          subtitle="Rejects due to hardness spec"
          testId="text-kpi-hardness-reject"
        />
      </div>

      {/* Row 2: Stamp Configuration Panel */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Stamp Configuration Panel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Part No</TableHead>
                <TableHead>Stamp Content</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Heat No</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.map((wo) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                  <TableCell>{wo.productPartNumber}</TableCell>
                  <TableCell className="bg-muted/50 p-2 font-mono text-xs border rounded">
                    OMMI | {wo.productPartNumber || "PART"} | H: {wo.heatNumber || "PENDING"} | {format(today, "yyMM")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{(wo.operationParams as any)?.markingMethod || "DOT PEEN"}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">{(wo.operationParams as any)?.markingLocation || "Boss Face"}</TableCell>
                  <TableCell className="font-mono text-xs">{wo.heatNumber || "N/A"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" data-testid={`button-view-stamp-config-${wo.id}`}>View</Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!workOrders || workOrders.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground italic">
                    No active inspection work orders
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 3: Pieces Available from Fettling */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-primary" />
            Pieces Available from Fettling
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Qty Available</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comingIn?.map((handoff) => (
                <TableRow key={handoff.id}>
                  <TableCell className="font-mono font-bold">{handoff.jobCardNumber}</TableCell>
                  <TableCell>{handoff.productName}</TableCell>
                  <TableCell className="font-black text-primary">{handoff.quantity} PCS</TableCell>
                  <TableCell>
                    <Badge className={handoff.jcPriority === 'HIGH' ? "bg-amber-100 text-amber-800" : ""}>
                      {handoff.jcPriority || 'NORMAL'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <CreateWorkOrderDialog handoff={handoff} />
                  </TableCell>
                </TableRow>
              ))}
              {(!comingIn || comingIn.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">
                    No pending pieces from Fettling
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 4: Today's Punching & ID Work Queue */}
      <Card className="border-primary/20">
        <CardHeader className="bg-primary/5 py-4 border-b">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <HardHat className="w-5 h-5 text-primary" />
            Today's Work Queue
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="pl-6">JC No</TableHead>
                <TableHead>Pieces</TableHead>
                <TableHead>Stamped</TableHead>
                <TableHead>Hardness</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.map((wo) => {
                const woLogs = inspectionLogs.filter(l => l.workOrderId === wo.id);
                const stamped = woLogs.reduce((acc, l) => acc + (l.producedQuantity || 0), 0);
                const tested = woLogs.reduce((acc, l) => acc + (Number((l.operationData as any)?.hardnessSampleCount) || 0), 0);
                const passed = tested - woLogs.reduce((acc, l) => acc + (Number((l.operationData as any)?.hardnessRejects) || 0), 0);
                
                return (
                  <TableRow key={wo.id} className="group">
                    <TableCell className="pl-6 font-mono font-bold">{wo.jobCardNumber}</TableCell>
                    <TableCell>{wo.targetQuantity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{stamped}</span>
                        <span className="text-xs text-muted-foreground">/ {wo.targetQuantity}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between w-24">
                          <span>Tested:</span>
                          <span className="font-bold">{tested}</span>
                        </div>
                        <div className="flex justify-between w-24 text-green-600">
                          <span>Passed:</span>
                          <span className="font-bold">{passed}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={wo.status === 'IN_PROGRESS' ? "text-blue-600 border-blue-200 bg-blue-50" : ""}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <InspectionLogDialog workOrder={wo} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 5: Inspection Results Panel */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Inspection Results (Recent Lots)
          </CardTitle>
          <Button variant="outline" size="sm" className="h-8" data-testid="button-view-all-logs">
            <History className="w-4 h-4 mr-2" /> View All Logs
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Log Date</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Hardness Pass</TableHead>
                <TableHead>Visual Pass</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inspectionLogs.slice(0, 5).map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono font-bold text-xs">{log.jobCardId ? "JC-..." : "N/A"}</TableCell>
                  <TableCell className="text-xs">{format(new Date(log.logDate), "dd/MM/yyyy")}</TableCell>
                  <TableCell>{log.producedQuantity}</TableCell>
                  <TableCell className="text-green-600 font-bold">
                    {(Number((log.operationData as any)?.hardnessSampleCount) || 0) - (Number((log.operationData as any)?.hardnessRejects) || 0)} / {(log.operationData as any)?.hardnessSampleCount || 0}
                  </TableCell>
                  <TableCell className="text-green-600 font-bold">
                    {log.producedQuantity} / {(log.producedQuantity || 0) + (log.scrapQuantity || 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">COMPLETED</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" className="h-8" data-testid={`button-cert-ready-${log.id}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Cert Ready
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 6: Issue to Next Stage */}
      <Card className="border-green-200 bg-green-50/30">
        <CardHeader>
          <CardTitle className="text-lg font-black text-green-900 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Issue to Next Stage
          </CardTitle>
          <p className="text-sm text-green-700">Formal handoff of inspected & released pieces to the next department.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-green-200">
                <TableHead className="text-green-900">JC No</TableHead>
                <TableHead className="text-green-900">Released Qty</TableHead>
                <TableHead className="text-green-900">Next Stage</TableHead>
                <TableHead className="text-right text-green-900 pr-4">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.filter(wo => wo.status === 'COMPLETED' || (wo.completedQuantity || 0) > 0).map((wo) => (
                <TableRow key={wo.id} className="border-green-100">
                  <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                  <TableCell className="font-bold">{wo.completedQuantity}</TableCell>
                  <TableCell>
                    <Badge className="bg-blue-600">NEXT STAGE</Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4">
                    <HandoffDialog workOrder={wo} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DeptProcessPlanCard stageType="INSPECTION" deptLabel="Punching & ID" />
    </div>
  );
}

function CreateWorkOrderDialog({ handoff }: { handoff: any }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertWorkOrderSchema),
    defaultValues: {
      workOrderNumber: `WO-INSP-${Date.now().toString().slice(-6)}`,
      jobCardId: handoff.jobCardId,
      plantId: handoff.plantId || "PLANT-001",
      productId: handoff.productId,
      targetQuantity: handoff.quantity,
      dueDate: format(new Date(), "yyyy-MM-dd"),
      operationName: "INSPECTION",
      status: "PENDING",
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/mes/work-orders", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/INSPECTION/coming-in"] });
      toast({ title: "Success", description: "Work order created" });
      setOpen(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" data-testid={`button-create-wo-${handoff.id}`}>Create WO</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Inspection Work Order</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            <FormField
              control={form.control}
              name="workOrderNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Work Order Number</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="targetQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Quantity</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-3 pt-4">
              <Button type="submit" disabled={mutation.isPending}>
                Create Work Order
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function InspectionLogDialog({ workOrder }: { workOrder: any }) {
  const [open, setOpen] = useState(false);
  const [ncrOpen, setNcrOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertProductionLogSchema),
    defaultValues: {
      workOrderId: workOrder.id,
      jobCardId: workOrder.jobCardId,
      logDate: format(new Date(), "yyyy-MM-dd"),
      producedQuantity: 0,
      scrapQuantity: 0,
      operationData: {
        visualRejectReason: "NONE",
        hardnessSampleCount: 0,
        hardnessMethod: "BRINELL",
        hardnessMin: "",
        hardnessMax: "",
        hardnessAvg: "",
        hardnessRejects: 0,
        stampingDone: true,
        stampingMethod: "DOT_PEEN"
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
        <Button size="sm" className="h-8">Add Log</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Inspection & Stamping Log</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => {
            submitWithGuard(workOrder.id, data);
            setOpen(false);
          })} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="producedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Inspected & Passed</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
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
                    <FormLabel>Visual Rejects</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="operationData.hardnessSampleCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hardness Samples</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.hardnessRejects"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hardness Rejects</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="operationData.hardnessAvg"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avg Hardness (HBW/HRC)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-6 pt-2">
              <FormField
                control={form.control}
                name="operationData.stampingDone"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value as boolean} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Stamping Done</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <WIProcessParamsPanel
              productId={workOrder.productId || workOrder.product_id}
              stageType="INSPECTION"
              jobCardNumber={workOrder.jobCardNumber}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="text-destructive border-destructive/20 hover:bg-destructive/10"
                onClick={() => setNcrOpen(true)}
                data-testid="button-raise-ncr"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Raise NCR
              </Button>
              <Button type="submit" disabled={logPending} data-testid="button-save-log">
                Save Log
              </Button>
            </div>
          </form>
        </Form>
        
        <RaiseNCRDialog
          open={ncrOpen}
          onOpenChange={setNcrOpen}
          defaultValues={{
            workOrderId: workOrder.id,
            productId: workOrder.productId,
            quantityAffected: form.getValues("scrapQuantity"),
            defectDescription: form.getValues("operationData.visualRejectReason"),
            heatNumberId: workOrder.heatNumberId
          }}
        />
      </DialogContent>
    </Dialog>
    <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} />
    </>
  );
}

function HandoffDialog({ workOrder }: { workOrder: any }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", `/api/mes/job-cards/${workOrder.jobCardId}/handoff`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders"] });
      toast({ title: "Success", description: "Handoff completed" });
      setOpen(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-green-600 h-9">
          Issue Now <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue to Next Stage</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <p className="text-sm text-muted-foreground">
            Issuing {workOrder.completedQuantity} pieces from JC: {workOrder.jobCardNumber} to the next stage.
          </p>
          <Button 
            className="w-full bg-green-600" 
            onClick={() => mutation.mutate({ 
              toStageType: "NEXT", // In a real app, we'd determine this from the routing
              quantity: workOrder.completedQuantity 
            })}
            disabled={mutation.isPending}
          >
            Confirm Handoff
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

