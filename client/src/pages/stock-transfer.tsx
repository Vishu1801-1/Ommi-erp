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
import { ArrowLeftRight, ArrowRight, Plus, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Warehouse, StorageLocation, MaterialGrade } from "@shared/schema";

interface TransferItem {
  inventoryStockId: string;
  heatNumberCode: string;
  gradeCode: string;
  availableQty: number;
  uom: string;
  transferQty: string;
}

export default function StockTransferPage() {
  const { toast } = useToast();

  const [fromWarehouseId, setFromWarehouseId] = useState("");
  const [fromLocationId, setFromLocationId] = useState("");
  const [toWarehouseId, setToWarehouseId] = useState("");
  const [toLocationId, setToLocationId] = useState("");
  const [reason, setReason] = useState("");
  const [items, setItems] = useState<TransferItem[]>([]);
  const [stockLoaded, setStockLoaded] = useState(false);

  const { data: warehouses } = useQuery<Warehouse[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: locations } = useQuery<StorageLocation[]>({ queryKey: ["/api/wms/storage-locations"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: heatNumbers } = useQuery<any[]>({ queryKey: ["/api/wms/heat-numbers"] });
  const { data: transfers, isLoading: histLoading } = useQuery<any[]>({ queryKey: ["/api/wms/stock-transfers"] });

  const fromLocations = locations?.filter(l => l.warehouseId === fromWarehouseId) || [];
  const toLocations = locations?.filter(l => l.warehouseId === toWarehouseId) || [];

  const { data: fromStock, refetch: refetchStock } = useQuery<any[]>({
    queryKey: ["/api/wms/inventory/warehouse/" + fromWarehouseId],
    enabled: false,
  });

  async function loadStock() {
    if (!fromWarehouseId) { toast({ title: "Select source warehouse first", variant: "destructive" }); return; }
    const result = await refetchStock();
    const stock = result.data || [];
    const filtered = stock.filter(s => {
      if (!fromLocationId) return true;
      return s.locationId === fromLocationId;
    }).filter(s => parseFloat(String(s.availableQuantity || 0)) > 0);
    const mapped: TransferItem[] = filtered.map(s => {
      const hn = heatNumbers?.find(h => h.id === s.heatNumberId);
      const g = grades?.find(g => g.id === s.materialGradeId);
      return { inventoryStockId: s.id, heatNumberCode: hn?.heatNumber || "-", gradeCode: g?.gradeCode || "-", availableQty: parseFloat(String(s.availableQuantity || 0)), uom: s.uom || "KG", transferQty: "" };
    });
    setItems(mapped);
    setStockLoaded(true);
  }

  const transferMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/stock-transfer", data); return r.json(); },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wms/inventory"] });
      setItems(prev => prev.map(item => ({ ...item, transferQty: "" })));
      setStockLoaded(false);
      setReason("");
      toast({ title: "Stock Transfer Complete", description: `${data.transactions?.length || 0} transaction(s) created` });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function updateQty(idx: number, val: string) {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, transferQty: val } : item));
  }

  function handleTransfer() {
    if (!toWarehouseId) { toast({ title: "Select destination warehouse", variant: "destructive" }); return; }
    if (!reason.trim()) { toast({ title: "Transfer reason is required", variant: "destructive" }); return; }
    const selectedItems = items.filter(i => i.transferQty && parseFloat(i.transferQty) > 0);
    if (!selectedItems.length) { toast({ title: "Enter transfer quantity for at least one item", variant: "destructive" }); return; }
    transferMutation.mutate({ items: selectedItems.map(i => ({ inventoryStockId: i.inventoryStockId, transferQty: i.transferQty })), fromWarehouseId, toWarehouseId, fromLocationId: fromLocationId || null, toLocationId: toLocationId || null, reason });
  }

  const totalQty = items.reduce((s, i) => s + (parseFloat(i.transferQty) || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Stock Transfer</h1>
          <p className="text-muted-foreground">Move inventory between warehouses and locations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* From Panel */}
        <Card>
          <CardHeader><CardTitle className="text-base">From (Source)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Warehouse <span className="text-destructive">*</span></Label>
              <Select value={fromWarehouseId} onValueChange={v => { setFromWarehouseId(v); setStockLoaded(false); setItems([]); }} data-testid="select-from-warehouse">
                <SelectTrigger><SelectValue placeholder="Select source warehouse" /></SelectTrigger>
                <SelectContent>{warehouses?.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Location (optional)</Label>
              <Select value={fromLocationId || "_none"} onValueChange={v => setFromLocationId(v === "_none" ? "" : v)} data-testid="select-from-location">
                <SelectTrigger><SelectValue placeholder="All locations" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">All Locations</SelectItem>
                  {fromLocations.map(l => <SelectItem key={l.id} value={l.id}>{l.locationCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={loadStock} variant="outline" className="w-full" data-testid="button-load-stock">
              <RefreshCw className="w-4 h-4 mr-2" />Load Available Stock
            </Button>
          </CardContent>
        </Card>

        {/* Arrow */}
        <div className="flex items-center justify-center">
          <ArrowRight className="h-8 w-8 text-muted-foreground" />
        </div>

        {/* To Panel */}
        <Card>
          <CardHeader><CardTitle className="text-base">To (Destination)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Warehouse <span className="text-destructive">*</span></Label>
              <Select value={toWarehouseId} onValueChange={setToWarehouseId} data-testid="select-to-warehouse">
                <SelectTrigger><SelectValue placeholder="Select destination warehouse" /></SelectTrigger>
                <SelectContent>{warehouses?.filter(w => w.id !== fromWarehouseId).map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Location (optional)</Label>
              <Select value={toLocationId || "_none"} onValueChange={v => setToLocationId(v === "_none" ? "" : v)} data-testid="select-to-location">
                <SelectTrigger><SelectValue placeholder="Any location" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">Any Location</SelectItem>
                  {toLocations.map(l => <SelectItem key={l.id} value={l.id}>{l.locationCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stock selection table */}
      {stockLoaded && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Items to Transfer</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="text-center text-muted-foreground py-6">No available stock in selected source</p>
            ) : (
              <Table data-testid="table-stock-items">
                <TableHeader>
                  <TableRow>
                    <TableHead>Heat Number</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">Available (kg)</TableHead>
                    <TableHead className="text-right">Transfer Qty (kg)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, idx) => (
                    <TableRow key={item.inventoryStockId} data-testid={`row-item-${idx}`}>
                      <TableCell className="font-mono text-sm">{item.heatNumberCode}</TableCell>
                      <TableCell>{item.gradeCode}</TableCell>
                      <TableCell className="text-right font-mono">{item.availableQty.toLocaleString()}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          className="w-28 text-right ml-auto"
                          value={item.transferQty}
                          onChange={e => updateQty(idx, e.target.value)}
                          max={item.availableQty}
                          placeholder="0"
                          data-testid={`input-transfer-qty-${idx}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reason + Transfer button */}
      {stockLoaded && items.length > 0 && (
        <Card>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-2">
              <Label>Transfer Reason <span className="text-destructive">*</span></Label>
              <Textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Production floor consolidation, quality segregation..." data-testid="input-reason" />
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="text-sm text-muted-foreground">Total to transfer: <span className="font-semibold text-foreground">{totalQty.toLocaleString()} kg</span></div>
              <Button onClick={handleTransfer} disabled={transferMutation.isPending || !reason.trim() || totalQty === 0} data-testid="button-transfer">
                <ArrowLeftRight className="w-4 h-4 mr-2" />
                {transferMutation.isPending ? "Transferring..." : "Execute Transfer"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transfer History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Transfer History</CardTitle></CardHeader>
        <CardContent>
          <Table data-testid="table-history">
            <TableHeader>
              <TableRow>
                <TableHead>Transaction #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead className="text-right">Qty (kg)</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {histLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-6">Loading...</TableCell></TableRow>
              ) : !transfers?.length ? (
                <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">No transfers recorded</TableCell></TableRow>
              ) : transfers.slice(0, 50).map(t => (
                <TableRow key={t.id} data-testid={`row-transfer-${t.id}`}>
                  <TableCell className="font-mono text-sm">{t.transactionNumber}</TableCell>
                  <TableCell>{t.transactionDate ? format(new Date(t.transactionDate), "dd-MMM-yyyy HH:mm") : "-"}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.fromWarehouseId)?.warehouseCode || "-"}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.toWarehouseId)?.warehouseCode || "-"}</TableCell>
                  <TableCell className="text-right font-mono">{parseFloat(String(t.quantity || 0)).toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-muted-foreground truncate max-w-[200px]">{t.remarks || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
