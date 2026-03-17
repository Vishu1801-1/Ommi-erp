import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PackageCheck, Plus, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import type { Warehouse } from "@shared/schema";

export default function FGReceiptPage() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Form state
  const [workOrderId, setWorkOrderId] = useState("");
  const [jobCardId, setJobCardId] = useState("");
  const [productId, setProductId] = useState("");
  const [heatNumberId, setHeatNumberId] = useState("");
  const [piecesProduced, setPiecesProduced] = useState("");
  const [grossWeightKg, setGrossWeightKg] = useState("");
  const [rejectedPieces, setRejectedPieces] = useState("0");
  const [destWarehouseId, setDestWarehouseId] = useState("");
  const [remarks, setRemarks] = useState("");

  const { data: receipts, isLoading } = useQuery<any[]>({ queryKey: ["/api/wms/fg-receipts"] });
  const { data: warehouses } = useQuery<Warehouse[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: workOrders } = useQuery<any[]>({ queryKey: ["/api/work-orders"] });
  const { data: jobCardsData } = useQuery<{ jobCards: any[] }>({ queryKey: ["/api/mes/job-cards"] });
  const jobCards = jobCardsData?.jobCards ?? [];
  const { data: products } = useQuery<any[]>({ queryKey: ["/api/products"] });
  const { data: heatNumbers } = useQuery<any[]>({ queryKey: ["/api/wms/heat-numbers"] });

  const fgWarehouses = warehouses?.filter(w => w.warehouseType === "FG" || w.warehouseCode?.startsWith("WH-FG") || w.warehouseCode?.startsWith("WH-QC")) || warehouses || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/fg-receipt", data); return r.json(); },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/fg-receipts"] });
      setIsCreateOpen(false);
      resetForm();
      toast({
        title: "FG Receipt Recorded",
        description: data?.autoCreatedNcrId
          ? "Finished goods receipt posted and an NCR was opened for rejected pieces."
          : "Finished goods receipt posted successfully.",
      });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setWorkOrderId(""); setJobCardId(""); setProductId(""); setHeatNumberId("");
    setPiecesProduced(""); setGrossWeightKg(""); setRejectedPieces("0"); setDestWarehouseId(""); setRemarks("");
  }

  function handleCreate() {
    if (!productId || !piecesProduced || !grossWeightKg) {
      toast({ title: "Validation", description: "Product, pieces produced, and gross weight are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      productId,
      heatNumberId: heatNumberId || null,
      quantityPieces: piecesProduced,
      weightKg: grossWeightKg,
      rejectedPieces: parseInt(rejectedPieces) || 0,
      jobCardId: jobCardId || null,
      workOrderId: workOrderId || null,
      destWarehouseId: destWarehouseId || null,
      remarks: remarks || null,
    });
  }

  const hasRejections = parseInt(rejectedPieces) > 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">FG Receipt</h1>
          <p className="text-muted-foreground">Record finished goods receipt from production into FG warehouse</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-receipt">
          <Plus className="w-4 h-4 mr-2" />New FG Receipt
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total">{receipts?.length || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Receipts</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-today">{receipts?.filter(r => { const d = r.transactionDate ? new Date(r.transactionDate) : null; const now = new Date(); return d && d.toDateString() === now.toDateString(); }).length || 0}</div><p className="text-xs text-muted-foreground mt-1">Today</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold font-mono" data-testid="stat-total-qty">{receipts?.reduce((s, r) => s + parseFloat(String(r.quantity || 0)), 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground mt-1">Total Weight (all time)</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-month">{receipts?.filter(r => { if (!r.transactionDate) return false; const d = new Date(r.transactionDate); const now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).length || 0}</div><p className="text-xs text-muted-foreground mt-1">This Month</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-4">
          <Table data-testid="table-receipts">
            <TableHeader>
              <TableRow>
                <TableHead>Transaction #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Work Order</TableHead>
                <TableHead>Weight (kg)</TableHead>
                <TableHead>Destination</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : !receipts?.length ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No FG receipts recorded</TableCell></TableRow>
              ) : receipts.map(r => (
                <TableRow key={r.id} data-testid={`row-receipt-${r.id}`}>
                  <TableCell className="font-mono text-sm">{r.transactionNumber}</TableCell>
                  <TableCell>{r.transactionDate ? format(new Date(r.transactionDate), "dd-MMM-yyyy HH:mm") : "-"}</TableCell>
                  <TableCell>{r.referenceNumber || "-"}</TableCell>
                  <TableCell className="font-mono">{parseFloat(String(r.quantity || 0)).toLocaleString()}</TableCell>
                  <TableCell>{r.toWarehouseId ? warehouses?.find(w => w.id === r.toWarehouseId)?.warehouseName : "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>New FG Receipt</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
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
            <div className="space-y-2 col-span-2">
              <Label>Product <span className="text-destructive">*</span></Label>
              <Select value={productId} onValueChange={setProductId} data-testid="select-product">
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {products?.map(p => <SelectItem key={p.id} value={p.id}>{p.productCode} — {p.productName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Heat Number</Label>
              <Select value={heatNumberId || "_none"} onValueChange={v => setHeatNumberId(v === "_none" ? "" : v)} data-testid="select-heat-number">
                <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">None</SelectItem>
                  {heatNumbers?.map(h => <SelectItem key={h.id} value={h.id}>{h.heatNumber}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Destination Warehouse</Label>
              <Select value={destWarehouseId || "_none"} onValueChange={v => setDestWarehouseId(v === "_none" ? "" : v)} data-testid="select-dest-warehouse">
                <SelectTrigger><SelectValue placeholder="Auto (FG)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Auto-select FG</SelectItem>
                  {fgWarehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pieces Produced <span className="text-destructive">*</span></Label>
              <Input type="number" value={piecesProduced} onChange={e => setPiecesProduced(e.target.value)} placeholder="0" data-testid="input-pieces" />
            </div>
            <div className="space-y-2">
              <Label>Gross Weight (kg) <span className="text-destructive">*</span></Label>
              <Input type="number" value={grossWeightKg} onChange={e => setGrossWeightKg(e.target.value)} placeholder="0.000" data-testid="input-weight" />
            </div>
            <div className="space-y-2">
              <Label>Rejected Pieces</Label>
              <Input type="number" value={rejectedPieces} onChange={e => setRejectedPieces(e.target.value)} placeholder="0" data-testid="input-rejected" />
            </div>
            {hasRejections && (
              <div className="col-span-2 flex items-center gap-2 text-amber-600 text-sm border border-amber-200 rounded-md p-2 bg-amber-50 dark:bg-amber-900/10">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>NCR will be auto-created for {rejectedPieces} rejected piece(s)</span>
              </div>
            )}
            <div className="col-span-2 space-y-2">
              <Label>Remarks</Label>
              <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Optional remarks..." data-testid="input-remarks" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-submit-receipt">
              <PackageCheck className="w-4 h-4 mr-2" />
              {createMutation.isPending ? "Saving..." : "Record FG Receipt"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
