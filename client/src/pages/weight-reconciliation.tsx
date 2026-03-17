import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Scale, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, startOfMonth } from "date-fns";
import { cn } from "@/lib/utils";

export default function WeightReconciliationPage() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);

  // Form state
  const [jobCardId, setJobCardId] = useState("");
  const [rmInput, setRmInput] = useState("");
  const [fgOutput, setFgOutput] = useState("");
  const [kerf, setKerf] = useState("");
  const [flash, setFlash] = useState("");
  const [turnings, setTurnings] = useState("");
  const [scaleLoss, setScaleLoss] = useState("");
  const [otherLoss, setOtherLoss] = useState("");
  const [tolerance, setTolerance] = useState("0.5");
  const [remarks, setRemarks] = useState("");

  const { data: recons, isLoading } = useQuery<any[]>({ queryKey: ["/api/wms/weight-reconciliations"] });
  const { data: jobCardsData } = useQuery<{ jobCards: any[] }>({ queryKey: ["/api/mes/job-cards"] });
  const jobCards = jobCardsData?.jobCards ?? [];

  const totalOutput = [fgOutput, kerf, flash, turnings, scaleLoss, otherLoss].reduce((sum, v) => sum + parseFloat(v || "0"), 0);
  const variance = rmInput ? parseFloat(rmInput) - totalOutput : 0;
  const variancePct = rmInput && parseFloat(rmInput) > 0 ? (variance / parseFloat(rmInput)) * 100 : 0;
  const isBalanced = Math.abs(variancePct) <= parseFloat(tolerance || "0.5");

  // Stats
  const monthStart = startOfMonth(new Date());
  const mtdRecons = recons?.filter(r => r.createdAt && new Date(r.createdAt) >= monthStart) || [];
  const avgYield = mtdRecons.length > 0 ? mtdRecons.reduce((s, r) => {
    const rm = parseFloat(String(r.rmInputWeight || 0));
    const fg = parseFloat(String(r.fgOutputWeight || 0));
    return s + (rm > 0 ? fg / rm * 100 : 0);
  }, 0) / mtdRecons.length : 0;
  const unbalancedPending = recons?.filter(r => !r.isBalanced && r.status !== "APPROVED").length || 0;
  const largestVariance = recons?.reduce((max, r) => Math.max(max, Math.abs(parseFloat(String(r.variancePercent || 0)))), 0) || 0;

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/weight-reconciliations", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/weight-reconciliations"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Weight Reconciliation Created" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => { const r = await apiRequest("PATCH", `/api/wms/weight-reconciliations/${id}/approve`, {}); return r.json(); },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/weight-reconciliations"] });
      setSelected(data);
      toast({ title: "Approved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setJobCardId(""); setRmInput(""); setFgOutput(""); setKerf(""); setFlash("");
    setTurnings(""); setScaleLoss(""); setOtherLoss(""); setTolerance("0.5"); setRemarks("");
  }

  function handleCreate() {
    if (!rmInput || parseFloat(rmInput) <= 0) {
      toast({ title: "Validation", description: "RM Input Weight is required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      jobCardId: jobCardId || null,
      rmInputWeight: rmInput,
      fgOutputWeight: fgOutput || "0",
      kerfWeight: kerf || "0",
      flashWeight: flash || "0",
      turningsWeight: turnings || "0",
      scaleLossWeight: scaleLoss || "0",
      otherLossWeight: otherLoss || "0",
      tolerancePercent: tolerance,
      remarks: remarks || null,
      status: "PENDING",
    });
  }

  const getVarianceBadge = (pct: number) => {
    const abs = Math.abs(pct);
    if (abs <= 0.5) return <Badge className="bg-green-100 text-green-800">{pct.toFixed(2)}%</Badge>;
    if (abs <= 2) return <Badge className="bg-amber-100 text-amber-800">{pct.toFixed(2)}%</Badge>;
    return <Badge variant="destructive">{pct.toFixed(2)}%</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Weight Reconciliation</h1>
          <p className="text-muted-foreground">Track material yield, losses, and weight balances per job</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-recon">
          <Plus className="w-4 h-4 mr-2" />New Reconciliation
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-green-600" data-testid="stat-yield">{avgYield.toFixed(1)}%</div><p className="text-xs text-muted-foreground mt-1">Avg Yield % (MTD)</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-amber-600" data-testid="stat-unbalanced">{unbalancedPending}</div><p className="text-xs text-muted-foreground mt-1">Unbalanced Pending</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-red-600" data-testid="stat-largest">{largestVariance.toFixed(2)}%</div><p className="text-xs text-muted-foreground mt-1">Largest Variance</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total">{recons?.length || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Reconciliations</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-4">
          <Table data-testid="table-recons">
            <TableHeader>
              <TableRow>
                <TableHead>Recon #</TableHead>
                <TableHead>Job Card</TableHead>
                <TableHead>RM Input</TableHead>
                <TableHead>FG Output</TableHead>
                <TableHead>Total Loss</TableHead>
                <TableHead>Variance</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : !recons?.length ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No reconciliations found</TableCell></TableRow>
              ) : recons.map(r => {
                const rmIn = parseFloat(String(r.rmInputWeight || 0));
                const fgOut = parseFloat(String(r.fgOutputWeight || 0));
                const totalLoss = rmIn - fgOut;
                const vPct = parseFloat(String(r.variancePercent || 0));
                return (
                  <TableRow key={r.id} data-testid={`row-recon-${r.id}`}>
                    <TableCell className="font-mono text-sm">{r.reconciliationNumber}</TableCell>
                    <TableCell>{r.jobCardId || "-"}</TableCell>
                    <TableCell>{rmIn.toLocaleString()} kg</TableCell>
                    <TableCell>{fgOut.toLocaleString()} kg</TableCell>
                    <TableCell>{totalLoss.toFixed(1)} kg</TableCell>
                    <TableCell>{getVarianceBadge(vPct)}</TableCell>
                    <TableCell>{r.isBalanced ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertTriangle className="h-4 w-4 text-amber-500" />}</TableCell>
                    <TableCell><Badge variant="outline">{r.status || "PENDING"}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => { setSelected(r); setIsDetailOpen(true); }} data-testid={`button-view-${r.id}`}>View</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>New Weight Reconciliation</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Job Card</Label>
                <Select value={jobCardId || "_none"} onValueChange={v => setJobCardId(v === "_none" ? "" : v)} data-testid="select-job-card">
                  <SelectTrigger><SelectValue placeholder="Select job card" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {jobCards?.map((j: any) => <SelectItem key={j.id} value={j.id}>{j.jobCardNumber}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>RM Input Weight (kg) <span className="text-destructive">*</span></Label>
                <Input type="number" value={rmInput} onChange={e => setRmInput(e.target.value)} placeholder="0.000" data-testid="input-rm-input" />
              </div>
            </div>
            <div className="border rounded-md p-3 space-y-3">
              <p className="text-sm font-medium">Loss Breakdown</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "FG Output (kg)", val: fgOutput, set: setFgOutput, testId: "input-fg-output" },
                  { label: "Kerf Loss (kg)", val: kerf, set: setKerf, testId: "input-kerf" },
                  { label: "Flash/Scale (kg)", val: flash, set: setFlash, testId: "input-flash" },
                  { label: "Turnings (kg)", val: turnings, set: setTurnings, testId: "input-turnings" },
                  { label: "Scale Loss (kg)", val: scaleLoss, set: setScaleLoss, testId: "input-scale" },
                  { label: "Other Loss (kg)", val: otherLoss, set: setOtherLoss, testId: "input-other" },
                ].map(({ label, val, set, testId }) => (
                  <div key={label} className="space-y-1">
                    <Label className="text-xs">{label}</Label>
                    <Input type="number" value={val} onChange={e => set(e.target.value)} placeholder="0.000" data-testid={testId} />
                  </div>
                ))}
              </div>
            </div>
            {rmInput && (
              <div className={cn("border rounded-md p-3 text-sm space-y-1", !isBalanced ? "border-red-300 bg-red-50 dark:bg-red-900/10" : "border-green-300 bg-green-50 dark:bg-green-900/10")}>
                <div className="flex justify-between"><span>Total Output</span><span className="font-mono">{totalOutput.toFixed(3)} kg</span></div>
                <div className="flex justify-between"><span>Variance</span><span className={cn("font-mono font-semibold", variance < 0 ? "text-destructive" : variance > 0 ? "text-amber-600" : "text-green-600")}>{variance.toFixed(3)} kg ({variancePct.toFixed(2)}%)</span></div>
                <div className="flex items-center gap-2 pt-1">{isBalanced ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertTriangle className="h-4 w-4 text-red-600" />}<span className={isBalanced ? "text-green-700" : "text-red-700"}>{isBalanced ? "Balanced" : "Unbalanced — review required"}</span></div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tolerance %</Label>
                <Input type="number" value={tolerance} onChange={e => setTolerance(e.target.value)} placeholder="0.5" data-testid="input-tolerance" />
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Notes..." data-testid="input-remarks" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-submit-recon">
              {createMutation.isPending ? "Saving..." : "Save Reconciliation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Sheet */}
      {selected && (
        <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent side="right" className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>{selected.reconciliationNumber}</SheetTitle>
              <SheetDescription>Weight Balance Details</SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">RM Input:</span> {parseFloat(String(selected.rmInputWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">FG Output:</span> {parseFloat(String(selected.fgOutputWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Kerf:</span> {parseFloat(String(selected.kerfWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Flash/Scale:</span> {parseFloat(String(selected.flashWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Turnings:</span> {parseFloat(String(selected.turningsWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Other Loss:</span> {parseFloat(String(selected.otherLossWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Variance:</span> {parseFloat(String(selected.varianceWeight || 0)).toFixed(3)} kg</div>
                <div><span className="text-muted-foreground">Variance %:</span> {parseFloat(String(selected.variancePercent || 0)).toFixed(2)}%</div>
              </div>
              {selected.remarks && <p className="text-sm text-muted-foreground">{selected.remarks}</p>}
              {selected.status !== "APPROVED" && (
                <Button
                  className="w-full"
                  onClick={() => approveMutation.mutate(selected.id)}
                  disabled={approveMutation.isPending}
                  data-testid="button-approve"
                >
                  {approveMutation.isPending ? "Approving..." : "Approve Reconciliation"}
                </Button>
              )}
              {selected.status === "APPROVED" && (
                <Badge className="bg-green-100 text-green-800 w-full justify-center py-2">Approved</Badge>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
