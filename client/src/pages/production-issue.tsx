import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowRightFromLine, Package, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { MaterialGrade } from "@shared/schema";

export default function ProductionIssuePage() {
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const [workOrderId, setWorkOrderId] = useState("");
  const [jobCardId, setJobCardId] = useState("");
  const [materialGradeId, setMaterialGradeId] = useState("");
  const [requiredQty, setRequiredQty] = useState("");
  const [overrideFIFO, setOverrideFIFO] = useState(false);
  const [overrideHeatNumberId, setOverrideHeatNumberId] = useState("");
  const [overrideJustification, setOverrideJustification] = useState("");
  const [lastResult, setLastResult] = useState<any | null>(null);

  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: workOrders } = useQuery<any[]>({ queryKey: ["/api/work-orders"] });
  const { data: jobCardsData } = useQuery<{ jobCards: any[] }>({ queryKey: ["/api/mes/job-cards"] });
  const jobCards = jobCardsData?.jobCards ?? [];
  const { data: history } = useQuery<any[]>({ queryKey: ["/api/wms/production-issues"] });

  const { data: fifoQueue, isLoading: fifoLoading } = useQuery<any[]>({
    queryKey: [`/api/wms/fifo-queue?materialGradeId=${materialGradeId}`],
    enabled: !!materialGradeId,
  });

  // Compute FIFO allocation preview
  const reqQty = parseFloat(requiredQty || "0");
  let remaining = reqQty;
  const allocations = (fifoQueue || []).map(lot => {
    const avail = parseFloat(String(lot.availableQuantity || 0));
    const alloc = Math.min(avail, remaining);
    remaining = Math.max(0, remaining - alloc);
    return { ...lot, willAllocate: alloc };
  });
  const canFulfill = reqQty > 0 && remaining === 0;

  const issueMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/production-issue", data); return r.json(); },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/production-issues"] });
      queryClient.invalidateQueries({ queryKey: [`/api/wms/fifo-queue?materialGradeId=${materialGradeId}`] });
      setLastResult(data);
      setRequiredQty("");
      toast({ title: "Production Issue Complete", description: `${data.issuedQuantity} kg issued — ${data.transactionNumber}` });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function handleIssue() {
    if (!materialGradeId || !requiredQty) {
      toast({ title: "Validation", description: "Material grade and quantity are required.", variant: "destructive" });
      return;
    }
    if (overrideFIFO && !overrideHeatNumberId) {
      toast({ title: "Validation", description: "Select a heat number for FIFO override.", variant: "destructive" });
      return;
    }
    if (overrideFIFO && !overrideJustification) {
      toast({ title: "Validation", description: "Override justification is required.", variant: "destructive" });
      return;
    }

    if (overrideFIFO) {
      issueMutation.mutate({ heatNumberId: overrideHeatNumberId, quantityKg: requiredQty, jobCardId: jobCardId || undefined, workOrderId: workOrderId || undefined, remarks: overrideJustification });
    } else {
      // FIFO mode — issue from oldest lot first
      const firstLot = fifoQueue?.find(l => parseFloat(String(l.availableQuantity || 0)) > 0);
      if (!firstLot) { toast({ title: "No Stock", description: "No available stock found for this grade.", variant: "destructive" }); return; }
      issueMutation.mutate({ heatNumberId: firstLot.heatNumberId, quantityKg: requiredQty, jobCardId: jobCardId || undefined, workOrderId: workOrderId || undefined });
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Production Issue</h1>
          <p className="text-muted-foreground">Issue raw materials to production floor using FIFO allocation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Issue Form */}
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="text-base">Issue Request</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Work Order</Label>
                  <Select value={workOrderId || "_none"} onValueChange={v => setWorkOrderId(v === "_none" ? "" : v)} data-testid="select-work-order">
                    <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">None</SelectItem>
                      {workOrders?.map(w => <SelectItem key={w.id} value={w.id}>{w.workOrderNumber}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Job Card</Label>
                  <Select value={jobCardId || "_none"} onValueChange={v => setJobCardId(v === "_none" ? "" : v)} data-testid="select-job-card">
                    <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">None</SelectItem>
                      {jobCards?.map(j => <SelectItem key={j.id} value={j.id}>{j.jobCardNumber}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Material Grade <span className="text-destructive">*</span></Label>
                <Select value={materialGradeId} onValueChange={v => { setMaterialGradeId(v); setLastResult(null); }} data-testid="select-grade">
                  <SelectTrigger><SelectValue placeholder="Select material grade" /></SelectTrigger>
                  <SelectContent>
                    {grades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode} — {g.gradeName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Required Quantity (kg) <span className="text-destructive">*</span></Label>
                <Input type="number" inputMode="decimal" value={requiredQty} onChange={e => setRequiredQty(e.target.value)} placeholder="0.000" data-testid="input-qty" className={isMobile ? "text-xl h-14 text-center font-bold" : ""} />
              </div>

              <div className="flex items-center gap-3 p-3 border rounded-md">
                <Switch id="override-fifo" checked={overrideFIFO} onCheckedChange={setOverrideFIFO} data-testid="switch-override-fifo" />
                <Label htmlFor="override-fifo" className="cursor-pointer">Override FIFO (select specific heat number)</Label>
              </div>

              {overrideFIFO && (
                <div className="space-y-3 p-3 border rounded-md bg-amber-50 dark:bg-amber-900/10">
                  <div className="space-y-2">
                    <Label>Heat Number <span className="text-destructive">*</span></Label>
                    <Select value={overrideHeatNumberId} onValueChange={setOverrideHeatNumberId} data-testid="select-override-heat">
                      <SelectTrigger><SelectValue placeholder="Select heat number" /></SelectTrigger>
                      <SelectContent>
                        {fifoQueue?.map(lot => <SelectItem key={lot.id} value={lot.heatNumberId || lot.id}>{lot.heatNumberCode || lot.heatNumberId} — {parseFloat(String(lot.availableQuantity || 0)).toLocaleString()} kg</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Justification <span className="text-destructive">*</span></Label>
                    <Textarea value={overrideJustification} onChange={e => setOverrideJustification(e.target.value)} placeholder="Reason for overriding FIFO sequence..." data-testid="input-justification" />
                  </div>
                </div>
              )}

              {reqQty > 0 && materialGradeId && !canFulfill && !overrideFIFO && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>Insufficient stock. Available: {(fifoQueue || []).reduce((s, l) => s + parseFloat(String(l.availableQuantity || 0)), 0).toFixed(1)} kg, Requested: {reqQty} kg</AlertDescription>
                </Alert>
              )}

              <Button
                className="w-full"
                onClick={handleIssue}
                disabled={issueMutation.isPending || (!overrideFIFO && !canFulfill && reqQty > 0)}
                data-testid="button-issue-to-floor"
              >
                <ArrowRightFromLine className="w-4 h-4 mr-2" />
                {issueMutation.isPending ? "Issuing..." : "Issue to Floor"}
              </Button>

              {lastResult && (
                <div className="p-3 border rounded-md bg-green-50 dark:bg-green-900/10 space-y-1 text-sm">
                  <div className="flex items-center gap-2 font-medium text-green-700"><CheckCircle2 className="h-4 w-4" />Issue Completed</div>
                  <div>Transaction: <span className="font-mono">{lastResult.transactionNumber}</span></div>
                  <div>Issued: <span className="font-semibold">{lastResult.issuedQuantity} kg</span></div>
                  <div>Remaining Stock: {lastResult.remainingStock?.toFixed(1)} kg</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right — FIFO Queue */}
        <div>
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Package className="h-4 w-4" />FIFO Queue {materialGradeId && <Badge variant="outline">{grades?.find(g => g.id === materialGradeId)?.gradeCode}</Badge>}</CardTitle></CardHeader>
            <CardContent>
              {!materialGradeId ? (
                <p className="text-center text-muted-foreground py-8">Select a material grade to see FIFO queue</p>
              ) : fifoLoading ? (
                <p className="text-center text-muted-foreground py-8">Loading...</p>
              ) : !fifoQueue?.length ? (
                <p className="text-center text-muted-foreground py-8">No available stock for this grade</p>
              ) : (
                <Table data-testid="table-fifo">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Receipt Date</TableHead>
                      <TableHead>Heat #</TableHead>
                      <TableHead className="text-right">Available kg</TableHead>
                      <TableHead className="text-right">Will Allocate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allocations.map((lot, i) => (
                      <TableRow key={lot.id} data-testid={`row-fifo-${i}`} className={cn(lot.willAllocate > 0 && "bg-primary/5")}>
                        <TableCell>{lot.receiptDate ? format(new Date(lot.receiptDate), "dd-MMM-yyyy") : "-"}</TableCell>
                        <TableCell className="font-mono text-sm">{lot.heatNumberCode || "-"}</TableCell>
                        <TableCell className="text-right font-mono">{parseFloat(String(lot.availableQuantity || 0)).toLocaleString()}</TableCell>
                        <TableCell className={cn("text-right font-mono font-semibold", lot.willAllocate > 0 ? "text-primary" : "text-muted-foreground")}>
                          {lot.willAllocate > 0 ? lot.willAllocate.toFixed(3) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Issue History</CardTitle></CardHeader>
        <CardContent>
          <Table data-testid="table-history">
            <TableHeader>
              <TableRow>
                <TableHead>Transaction #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Heat Number</TableHead>
                <TableHead className="text-right">Quantity (kg)</TableHead>
                <TableHead>Job Card</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!history?.length ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No production issues recorded</TableCell></TableRow>
              ) : history.slice(0, 20).map(t => (
                <TableRow key={t.id} data-testid={`row-history-${t.id}`}>
                  <TableCell className="font-mono text-sm">{t.transactionNumber}</TableCell>
                  <TableCell>{t.transactionDate ? format(new Date(t.transactionDate), "dd-MMM-yyyy HH:mm") : "-"}</TableCell>
                  <TableCell className="font-mono text-sm">{t.heatNumberId || "-"}</TableCell>
                  <TableCell className="text-right font-mono">{parseFloat(String(t.quantity || 0)).toLocaleString()}</TableCell>
                  <TableCell>{t.referenceId || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
