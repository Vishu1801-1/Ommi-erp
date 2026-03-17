import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardEdit, RefreshCw, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Warehouse, StorageLocation, MaterialGrade } from "@shared/schema";

const ADJUSTMENT_TYPES = ["CYCLE_COUNT", "PHYSICAL_INVENTORY", "DAMAGE_WRITE_OFF", "FOUND_STOCK", "EXPIRED_STOCK", "MANUAL"];

export default function StockAdjustmentPage() {
  const { toast } = useToast();
  const [warehouseId, setWarehouseId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [stockLoaded, setStockLoaded] = useState(false);
  const [adjustmentType, setAdjustmentType] = useState("MANUAL");
  const [reason, setReason] = useState("");

  const { data: warehouses } = useQuery<Warehouse[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: locations } = useQuery<StorageLocation[]>({ queryKey: ["/api/wms/storage-locations"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: heatNumbers } = useQuery<any[]>({ queryKey: ["/api/wms/heat-numbers"] });
  const { data: adjustments, isLoading: histLoading } = useQuery<any[]>({ queryKey: ["/api/wms/stock-adjustments"] });

  const warehouseLocations = locations?.filter(l => l.warehouseId === warehouseId) || [];

  const { refetch: refetchStock } = useQuery<any[]>({
    queryKey: ["/api/wms/inventory/warehouse/" + warehouseId],
    enabled: false,
  });

  async function loadStock() {
    if (!warehouseId) { toast({ title: "Select warehouse first", variant: "destructive" }); return; }
    const result = await refetchStock();
    const stock = (result.data || []).filter(s => {
      if (locationId) return s.locationId === locationId;
      return true;
    });
    setStockItems(stock.map(s => ({
      ...s,
      physicalQty: "",
      gradeName: grades?.find(g => g.id === s.materialGradeId)?.gradeCode || "-",
      heatNum: heatNumbers?.find(h => h.id === s.heatNumberId)?.heatNumber || "-",
      systemQty: parseFloat(String(s.availableQuantity || 0)),
    })));
    setStockLoaded(true);
  }

  function updatePhysical(id: string, val: string) {
    setStockItems(prev => prev.map(s => s.id === id ? { ...s, physicalQty: val } : s));
  }

  const adjustMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/stock-adjustment", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-adjustments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wms/inventory"] });
      toast({ title: "Adjustment Posted" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  async function handlePostAll() {
    if (!reason.trim()) { toast({ title: "Reason is required", variant: "destructive" }); return; }
    const toAdjust = stockItems.filter(s => s.physicalQty !== "" && parseFloat(s.physicalQty) !== s.systemQty);
    if (!toAdjust.length) { toast({ title: "No adjustments needed", description: "All physical counts match system quantities." }); return; }
    for (const item of toAdjust) {
      await adjustMutation.mutateAsync({ inventoryStockId: item.id, physicalQty: item.physicalQty, reason, adjustmentType, warehouseId });
    }
    toast({ title: `${toAdjust.length} adjustment(s) posted` });
  }

  const hasAdjustments = stockItems.some(s => s.physicalQty !== "" && parseFloat(s.physicalQty) !== s.systemQty);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Stock Adjustment</h1>
          <p className="text-muted-foreground">Record physical counts and adjust inventory to match reality</p>
        </div>
      </div>

      {/* Warehouse + Load */}
      <Card>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Warehouse <span className="text-destructive">*</span></Label>
              <Select value={warehouseId} onValueChange={v => { setWarehouseId(v); setStockLoaded(false); setStockItems([]); }} data-testid="select-warehouse">
                <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                <SelectContent>{warehouses?.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Location (optional)</Label>
              <Select value={locationId || "_none"} onValueChange={v => setLocationId(v === "_none" ? "" : v)} data-testid="select-location">
                <SelectTrigger><SelectValue placeholder="All locations" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">All</SelectItem>
                  {warehouseLocations.map(l => <SelectItem key={l.id} value={l.id}>{l.locationCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Adjustment Type</Label>
              <Select value={adjustmentType} onValueChange={setAdjustmentType} data-testid="select-adj-type">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{ADJUSTMENT_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={loadStock} className="w-full" variant="outline" data-testid="button-load-stock">
                <RefreshCw className="w-4 h-4 mr-2" />Load Stock
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Count table */}
      {stockLoaded && (
        <Card>
          <CardHeader><CardTitle className="text-base">Physical Count Entry</CardTitle></CardHeader>
          <CardContent>
            {stockItems.length === 0 ? (
              <p className="text-center text-muted-foreground py-6">No stock found in selected location</p>
            ) : (
              <Table data-testid="table-count">
                <TableHeader>
                  <TableRow>
                    <TableHead>Heat Number</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">System Qty</TableHead>
                    <TableHead className="text-right">Physical Count</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockItems.map(s => {
                    const phys = s.physicalQty !== "" ? parseFloat(s.physicalQty) : null;
                    const variance = phys != null ? phys - s.systemQty : null;
                    return (
                      <TableRow key={s.id} data-testid={`row-stock-${s.id}`}>
                        <TableCell className="font-mono text-sm">{s.heatNum}</TableCell>
                        <TableCell>{s.gradeName}</TableCell>
                        <TableCell className="text-right font-mono">{s.systemQty.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            className="w-28 text-right ml-auto"
                            value={s.physicalQty}
                            onChange={e => updatePhysical(s.id, e.target.value)}
                            placeholder={String(s.systemQty)}
                            data-testid={`input-physical-${s.id}`}
                          />
                        </TableCell>
                        <TableCell className={cn("text-right font-mono font-semibold", variance == null ? "" : variance > 0 ? "text-green-600" : variance < 0 ? "text-red-600" : "text-muted-foreground")}>
                          {variance == null ? "—" : variance > 0 ? `+${variance.toFixed(3)}` : variance.toFixed(3)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {stockLoaded && stockItems.length > 0 && (
        <Card>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-2">
              <Label>Adjustment Reason <span className="text-destructive">*</span></Label>
              <Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Why are you adjusting stock? e.g. Physical count discrepancy found during monthly audit..." data-testid="input-reason" />
            </div>
            {hasAdjustments && (
              <div className="flex items-center gap-2 text-amber-600 text-sm p-3 border border-amber-200 rounded-md bg-amber-50 dark:bg-amber-900/10">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>{stockItems.filter(s => s.physicalQty !== "" && parseFloat(s.physicalQty) !== s.systemQty).length} item(s) have variances and will be adjusted</span>
              </div>
            )}
            <Button onClick={handlePostAll} disabled={adjustMutation.isPending || !reason.trim()} data-testid="button-post-adj">
              <ClipboardEdit className="w-4 h-4 mr-2" />
              {adjustMutation.isPending ? "Posting..." : "Post Adjustments"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Adjustment History</CardTitle></CardHeader>
        <CardContent>
          <Table data-testid="table-history">
            <TableHeader>
              <TableRow>
                <TableHead>Transaction #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {histLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6">Loading...</TableCell></TableRow>
              ) : !adjustments?.length ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6 text-muted-foreground">No adjustments recorded</TableCell></TableRow>
              ) : adjustments.slice(0, 50).map(t => (
                <TableRow key={t.id} data-testid={`row-adj-${t.id}`}>
                  <TableCell className="font-mono text-sm">{t.transactionNumber}</TableCell>
                  <TableCell>{t.transactionDate ? format(new Date(t.transactionDate), "dd-MMM-yyyy HH:mm") : "-"}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.fromWarehouseId)?.warehouseCode || "-"}</TableCell>
                  <TableCell className="text-right font-mono">{parseFloat(String(t.quantity || 0)).toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-muted-foreground truncate max-w-xs">{t.remarks || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
