import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Recycle, Plus, Search, TrendingUp, Scale, Clock, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, startOfMonth } from "date-fns";
import { cn } from "@/lib/utils";
import type { ScrapSale, MaterialGrade } from "@shared/schema";

const SCRAP_TYPES = ["KERF", "FLASH", "TURNINGS", "SCALE_LOSS", "END_PIECE", "OXIDE_SCALE", "REJECTION", "MIXED"];
const STATUSES = ["DRAFT", "WEIGHED", "INVOICED", "CLOSED"];

const statusColors: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  WEIGHED: "bg-blue-100 text-blue-800",
  INVOICED: "bg-amber-100 text-amber-800",
  CLOSED: "bg-green-100 text-green-800",
};

function statusNext(status: string) {
  const idx = STATUSES.indexOf(status);
  return idx >= 0 && idx < STATUSES.length - 1 ? STATUSES[idx + 1] : null;
}

export default function ScrapSalesPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<any | null>(null);

  // Create form state
  const [scrapType, setScrapType] = useState("");
  const [materialGradeId, setMaterialGradeId] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [ratePerKg, setRatePerKg] = useState("");
  const [estimatedWeight, setEstimatedWeight] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [saleDate, setSaleDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [remarks, setRemarks] = useState("");

  // Weighbridge (for detail)
  const [inwardWeight, setInwardWeight] = useState("");
  const [tareWeight, setTareWeight] = useState("");

  const { data: sales, isLoading } = useQuery<ScrapSale[]>({ queryKey: ["/api/wms/scrap-sales"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });

  const monthStart = startOfMonth(new Date());
  const mtdSales = sales?.filter(s => s.saleDate && new Date(s.saleDate) >= monthStart) || [];
  const totalRevenue = mtdSales.reduce((sum, s) => sum + parseFloat(String(s.netAmount || 0)), 0);
  const totalWeight = mtdSales.reduce((sum, s) => sum + parseFloat(String(s.netWeight || s.estimatedWeight || 0)), 0);
  const pendingCount = sales?.filter(s => s.status === "DRAFT" || s.status === "WEIGHED").length || 0;
  const avgRate = totalWeight > 0 ? totalRevenue / totalWeight : 0;

  const grossAmt = estimatedWeight && ratePerKg ? parseFloat(estimatedWeight) * parseFloat(ratePerKg) : 0;
  const gstAmt = grossAmt * 0.18;
  const netAmt = grossAmt + gstAmt;

  const netWeight = inwardWeight && tareWeight ? Math.max(0, parseFloat(inwardWeight) - parseFloat(tareWeight)) : null;

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/scrap-sales", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/scrap-sales"] });
      setIsCreateOpen(false);
      resetCreate();
      toast({ title: "Scrap Sale Created" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, extra }: any) => {
      const r = await apiRequest("PATCH", `/api/wms/scrap-sales/${id}`, { status, ...extra });
      return r.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/scrap-sales"] });
      setSelectedSale(data);
      toast({ title: "Status Updated" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetCreate() {
    setScrapType(""); setMaterialGradeId(""); setBuyerName(""); setRatePerKg(""); setEstimatedWeight("");
    setVehicleNumber(""); setSaleDate(format(new Date(), "yyyy-MM-dd")); setRemarks("");
  }

  function handleCreate() {
    if (!scrapType || !buyerName || !ratePerKg || !estimatedWeight) {
      toast({ title: "Validation", description: "Scrap type, buyer, rate, and estimated weight are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({ scrapType, materialGradeId: materialGradeId || null, buyerName, ratePerKg, totalWeight: estimatedWeight, estimatedWeight, vehicleNumber: vehicleNumber || null, saleDate, remarks: remarks || null, status: "DRAFT", gstRate: "18" });
  }

  function handleAdvanceStatus() {
    if (!selectedSale) return;
    const next = statusNext(selectedSale.status || "DRAFT");
    if (!next) return;
    const extra: any = {};
    if (next === "WEIGHED" && netWeight != null) {
      extra.inwardWeight = inwardWeight;
      extra.tareWeight = tareWeight;
      extra.netWeight = String(netWeight);
      const gross = netWeight * parseFloat(String(selectedSale.ratePerKg || 0));
      const gst = gross * 0.18;
      extra.grossAmount = String(gross.toFixed(2));
      extra.gstAmount = String(gst.toFixed(2));
      extra.netAmount = String((gross + gst).toFixed(2));
    }
    updateStatusMutation.mutate({ id: selectedSale.id, status: next, ...extra });
  }

  const filtered = sales?.filter(s => !search || s.saleNumber?.toLowerCase().includes(search.toLowerCase()) || s.buyerName?.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Scrap Sales</h1>
          <p className="text-muted-foreground">Manage scrap disposal, weighbridge, and invoicing</p>
        </div>
        <Button onClick={() => { resetCreate(); setIsCreateOpen(true); }} data-testid="button-create-sale">
          <Plus className="w-4 h-4 mr-2" />New Scrap Sale
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><Scale className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold" data-testid="stat-weight">{totalWeight.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground">MTD Weight Sold</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold text-green-600" data-testid="stat-revenue">₹{totalRevenue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</div><p className="text-xs text-muted-foreground">MTD Revenue</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold text-amber-600" data-testid="stat-pending">{pendingCount}</div><p className="text-xs text-muted-foreground">Pending Collections</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><Recycle className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold" data-testid="stat-avg-rate">₹{avgRate.toLocaleString("en-IN", { maximumFractionDigits: 0 })}/kg</div><p className="text-xs text-muted-foreground">Avg Rate (MTD)</p></div></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search by sale # or buyer..." value={search} onChange={e => setSearch(e.target.value)} data-testid="input-search" />
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-sales">
            <TableHeader>
              <TableRow>
                <TableHead>Sale #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Scrap Type</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Est. Wt (kg)</TableHead>
                <TableHead>Net Wt (kg)</TableHead>
                <TableHead>Rate/kg</TableHead>
                <TableHead>Net Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={10} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">No scrap sales found</TableCell></TableRow>
              ) : filtered.map(s => (
                <TableRow key={s.id} data-testid={`row-sale-${s.id}`}>
                  <TableCell className="font-mono text-sm">{s.saleNumber}</TableCell>
                  <TableCell>{s.saleDate ? format(new Date(s.saleDate), "dd-MMM-yyyy") : "-"}</TableCell>
                  <TableCell><Badge variant="outline">{s.scrapType}</Badge></TableCell>
                  <TableCell>{s.buyerName}</TableCell>
                  <TableCell>{parseFloat(String(s.estimatedWeight || 0)).toLocaleString()}</TableCell>
                  <TableCell>{s.netWeight ? parseFloat(String(s.netWeight)).toLocaleString() : "-"}</TableCell>
                  <TableCell className="font-mono">₹{parseFloat(String(s.ratePerKg || 0)).toLocaleString()}</TableCell>
                  <TableCell className="font-mono">₹{parseFloat(String(s.netAmount || s.grossAmount || 0)).toLocaleString()}</TableCell>
                  <TableCell><Badge className={statusColors[s.status || "DRAFT"]}>{s.status || "DRAFT"}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => { setSelectedSale(s); setInwardWeight(""); setTareWeight(""); setIsDetailOpen(true); }} data-testid={`button-view-${s.id}`}>
                      Manage
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>New Scrap Sale</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label>Scrap Type <span className="text-destructive">*</span></Label>
              <Select value={scrapType} onValueChange={setScrapType} data-testid="select-scrap-type">
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{SCRAP_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Material Grade</Label>
              <Select value={materialGradeId || "_none"} onValueChange={v => setMaterialGradeId(v === "_none" ? "" : v)} data-testid="select-grade">
                <SelectTrigger><SelectValue placeholder="Any grade" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Any / Mixed</SelectItem>
                  {grades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label>Buyer Name <span className="text-destructive">*</span></Label>
              <Input value={buyerName} onChange={e => setBuyerName(e.target.value)} placeholder="Scrap buyer / dealer" data-testid="input-buyer" />
            </div>
            <div className="space-y-2">
              <Label>Rate per kg (₹) <span className="text-destructive">*</span></Label>
              <Input type="number" value={ratePerKg} onChange={e => setRatePerKg(e.target.value)} placeholder="0.00" data-testid="input-rate" />
            </div>
            <div className="space-y-2">
              <Label>Est. Weight (kg) <span className="text-destructive">*</span></Label>
              <Input type="number" value={estimatedWeight} onChange={e => setEstimatedWeight(e.target.value)} placeholder="0" data-testid="input-weight" />
            </div>
            {estimatedWeight && ratePerKg && (
              <div className="col-span-2 border rounded-md p-3 space-y-1 text-sm bg-muted/30">
                <div className="flex justify-between"><span>Gross Amount</span><span className="font-mono">₹{grossAmt.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between"><span>GST @18%</span><span className="font-mono">₹{gstAmt.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                <div className="flex justify-between font-semibold border-t pt-1 mt-1"><span>Net Payable</span><span className="font-mono">₹{netAmt.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Vehicle No.</Label>
              <Input value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value)} placeholder="MH-12-AB-1234" data-testid="input-vehicle" />
            </div>
            <div className="space-y-2">
              <Label>Sale Date</Label>
              <Input type="date" value={saleDate} onChange={e => setSaleDate(e.target.value)} data-testid="input-sale-date" />
            </div>
            <div className="space-y-2 col-span-2">
              <Label>Remarks</Label>
              <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Optional remarks" data-testid="input-remarks" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-submit-sale">
              {createMutation.isPending ? "Saving..." : "Create Scrap Sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail / Pipeline Sheet */}
      {selectedSale && (
        <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent side="right" className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>{selectedSale.saleNumber}</SheetTitle>
              <SheetDescription>{selectedSale.buyerName} — {selectedSale.scrapType}</SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-5">
              {/* Status Pipeline */}
              <div className="flex gap-1 flex-wrap">
                {STATUSES.map((s, i) => {
                  const idx = STATUSES.indexOf(selectedSale.status || "DRAFT");
                  const done = i <= idx;
                  return <Badge key={s} className={cn("text-xs", done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{i + 1}. {s}</Badge>;
                })}
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Est. Weight:</span> {parseFloat(String(selectedSale.estimatedWeight || 0)).toLocaleString()} kg</div>
                <div><span className="text-muted-foreground">Rate:</span> ₹{parseFloat(String(selectedSale.ratePerKg || 0)).toLocaleString()}/kg</div>
                <div><span className="text-muted-foreground">Net Weight:</span> {selectedSale.netWeight ? `${parseFloat(String(selectedSale.netWeight)).toLocaleString()} kg` : "Pending"}</div>
                <div><span className="text-muted-foreground">Net Amount:</span> ₹{parseFloat(String(selectedSale.netAmount || 0)).toLocaleString()}</div>
                {selectedSale.vehicleNumber && <div className="col-span-2"><span className="text-muted-foreground">Vehicle:</span> {selectedSale.vehicleNumber}</div>}
              </div>

              {/* Weighbridge (shown if DRAFT → WEIGHED transition) */}
              {selectedSale.status === "DRAFT" && (
                <div className="border rounded-md p-4 space-y-3">
                  <p className="text-sm font-medium">Weighbridge Entry (required for WEIGHED status)</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Inward Weight (kg)</Label>
                      <Input type="number" value={inwardWeight} onChange={e => setInwardWeight(e.target.value)} placeholder="Loaded vehicle" data-testid="input-inward-wt" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Tare Weight (kg)</Label>
                      <Input type="number" value={tareWeight} onChange={e => setTareWeight(e.target.value)} placeholder="Empty vehicle" data-testid="input-tare-wt" />
                    </div>
                  </div>
                  {netWeight != null && (
                    <div className="text-sm font-semibold">Net Weight: <span className="text-primary">{netWeight.toLocaleString()} kg</span></div>
                  )}
                </div>
              )}

              {/* Next status button */}
              {statusNext(selectedSale.status || "DRAFT") && (
                <Button
                  className="w-full"
                  onClick={handleAdvanceStatus}
                  disabled={updateStatusMutation.isPending || (selectedSale.status === "DRAFT" && (!inwardWeight || !tareWeight))}
                  data-testid="button-advance-status"
                >
                  {updateStatusMutation.isPending ? "Updating..." : `Mark as ${statusNext(selectedSale.status || "DRAFT")}`}
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
