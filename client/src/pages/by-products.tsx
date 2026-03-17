import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PackageSearch, Plus, Package, Recycle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import type { MaterialGrade } from "@shared/schema";

const BY_PRODUCT_TYPES = ["KERF", "FLASH", "TURNINGS", "SCALE_LOSS", "END_PIECE", "OXIDE_SCALE", "REJECTION"];
const SOURCE_STAGES = ["CUTTING", "FORGING", "HEAT_TREATMENT", "MACHINING", "SHOT_BLASTING", "INSPECTION"];

export default function ByProductsPage() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Form state
  const [bpType, setBpType] = useState("");
  const [sourceStage, setSourceStage] = useState("");
  const [heatNumberId, setHeatNumberId] = useState("");
  const [materialGradeId, setMaterialGradeId] = useState("");
  const [grossWeight, setGrossWeight] = useState("");
  const [isRecoverable, setIsRecoverable] = useState(true);
  const [remarks, setRemarks] = useState("");

  const { data: summary } = useQuery<any>({ queryKey: ["/api/wms/by-products/summary"] });
  const { data: entries, isLoading } = useQuery<any[]>({ queryKey: ["/api/wms/by-products"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: heatNumbers } = useQuery<any[]>({ queryKey: ["/api/wms/heat-numbers"] });
  const { data: scrapSales } = useQuery<any[]>({ queryKey: ["/api/wms/scrap-sales"] });

  const unlinkedEntries = entries?.filter(e => !e.scrapSaleId) || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/by-products", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/by-products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wms/by-products/summary"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "By-Product Recorded" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const linkMutation = useMutation({
    mutationFn: async ({ id, scrapSaleId }: any) => { const r = await apiRequest("PATCH", `/api/wms/by-products/${id}/link-scrap-sale`, { scrapSaleId }); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/by-products"] });
      setSelectedIds([]);
      toast({ title: "Linked to Scrap Sale" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setBpType(""); setSourceStage(""); setHeatNumberId(""); setMaterialGradeId(""); setGrossWeight(""); setIsRecoverable(true); setRemarks("");
  }

  function handleCreate() {
    if (!bpType || !sourceStage || !grossWeight) {
      toast({ title: "Validation", description: "Type, source stage, and gross weight are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({ byProductType: bpType, sourceStage, heatNumberId: heatNumberId || null, materialGradeId: materialGradeId || null, grossWeight, isRecoverable, remarks: remarks || null });
  }

  function toggleSelect(id: string) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  }

  const activeDraftSales = scrapSales?.filter(s => s.status === "DRAFT") || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">By-Products</h1>
          <p className="text-muted-foreground">Record and manage manufacturing by-products (kerf, flash, turnings, etc.)</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-entry">
          <Plus className="w-4 h-4 mr-2" />Record By-Product
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total-count">{summary?.totalCount || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Entries</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total-weight">{parseFloat(String(summary?.totalWeight || 0)).toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground mt-1">Total Weight</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-amber-600" data-testid="stat-unlinked-count">{summary?.unlinkedCount || 0}</div><p className="text-xs text-muted-foreground mt-1">Unlinked to Sale</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-amber-600" data-testid="stat-unlinked-weight">{parseFloat(String(summary?.unlinkedWeight || 0)).toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground mt-1">Unlinked Weight</p></CardContent></Card>
      </div>

      {/* By-type breakdown */}
      {summary?.byType && Object.keys(summary.byType).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(summary.byType).map(([type, data]: [string, any]) => (
            <Card key={type}><CardContent className="pt-3">
              <div className="text-xs text-muted-foreground">{type}</div>
              <div className="font-medium text-sm">{data.count} entries · {parseFloat(String(data.weight)).toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div>
            </CardContent></Card>
          ))}
        </div>
      )}

      {/* Batch link toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 p-3 border rounded-md bg-muted/30 flex-wrap">
          <span className="text-sm">{selectedIds.length} selected</span>
          <Select onValueChange={(saleId) => selectedIds.forEach(id => linkMutation.mutate({ id, scrapSaleId: saleId }))}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Link to Scrap Sale" /></SelectTrigger>
            <SelectContent>
              {activeDraftSales.map(s => <SelectItem key={s.id} value={s.id}>{s.saleNumber} — {s.buyerName}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" onClick={() => setSelectedIds([])}>Clear Selection</Button>
        </div>
      )}

      <Card>
        <CardContent className="pt-4">
          <Table data-testid="table-entries">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"><Checkbox checked={selectedIds.length === unlinkedEntries.length && unlinkedEntries.length > 0} onCheckedChange={(c) => setSelectedIds(c ? unlinkedEntries.map(e => e.id) : [])} data-testid="checkbox-select-all" /></TableHead>
                <TableHead>Entry #</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Source Stage</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Heat Number</TableHead>
                <TableHead>Gross Weight</TableHead>
                <TableHead>Recoverable</TableHead>
                <TableHead>Scrap Sale</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : !entries?.length ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No by-product entries found</TableCell></TableRow>
              ) : entries.map(e => {
                const grade = grades?.find(g => g.id === e.materialGradeId);
                const hn = heatNumbers?.find(h => h.id === e.heatNumberId);
                const canSelect = !e.scrapSaleId;
                return (
                  <TableRow key={e.id} data-testid={`row-entry-${e.id}`}>
                    <TableCell><Checkbox checked={selectedIds.includes(e.id)} disabled={!canSelect} onCheckedChange={() => canSelect && toggleSelect(e.id)} data-testid={`checkbox-entry-${e.id}`} /></TableCell>
                    <TableCell className="font-mono text-sm">{e.entryNumber}</TableCell>
                    <TableCell><Badge variant="outline">{e.byProductType}</Badge></TableCell>
                    <TableCell>{e.sourceStage}</TableCell>
                    <TableCell>{grade?.gradeCode || "-"}</TableCell>
                    <TableCell className="font-mono text-sm">{hn?.heatNumber || "-"}</TableCell>
                    <TableCell>{parseFloat(String(e.grossWeight || 0)).toLocaleString()} kg</TableCell>
                    <TableCell>{e.isRecoverable ? <Badge className="bg-green-100 text-green-800">Yes</Badge> : <Badge variant="secondary">No</Badge>}</TableCell>
                    <TableCell>{e.scrapSaleId ? <Badge className="bg-blue-100 text-blue-800">Linked</Badge> : <Badge variant="outline">Unlinked</Badge>}</TableCell>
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
          <DialogHeader><DialogTitle>Record By-Product Entry</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-2">
              <Label>By-Product Type <span className="text-destructive">*</span></Label>
              <Select value={bpType} onValueChange={setBpType} data-testid="select-bp-type">
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{BY_PRODUCT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Source Stage <span className="text-destructive">*</span></Label>
              <Select value={sourceStage} onValueChange={setSourceStage} data-testid="select-source-stage">
                <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
                <SelectContent>{SOURCE_STAGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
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
              <Label>Material Grade</Label>
              <Select value={materialGradeId || "_none"} onValueChange={v => setMaterialGradeId(v === "_none" ? "" : v)} data-testid="select-grade">
                <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">None</SelectItem>
                  {grades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Gross Weight (kg) <span className="text-destructive">*</span></Label>
              <Input type="number" value={grossWeight} onChange={e => setGrossWeight(e.target.value)} placeholder="0.000" data-testid="input-gross-weight" />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <Checkbox id="is-recoverable" checked={isRecoverable} onCheckedChange={c => setIsRecoverable(c === true)} data-testid="checkbox-recoverable" />
              <Label htmlFor="is-recoverable">Recoverable</Label>
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Remarks</Label>
              <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Optional notes..." data-testid="input-remarks" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-submit-entry">
              {createMutation.isPending ? "Saving..." : "Record Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
