import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClipboardList, Plus, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Warehouse, MaterialGrade, StockTake } from "@shared/schema";

const STATUS_COLORS: Record<string, string> = {
  PLANNED: "bg-muted text-muted-foreground",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-amber-100 text-amber-800",
  CLOSED: "bg-green-100 text-green-800",
};

export default function StockTakePage() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<any | null>(null);

  // Create form state
  const [warehouseId, setWarehouseId] = useState("");
  const [takeType, setTakeType] = useState("CYCLE_COUNT");
  const [scheduledDate, setScheduledDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [conductedBy, setConductedBy] = useState("");
  const [remarks, setRemarks] = useState("");

  const { data: takes, isLoading } = useQuery<StockTake[]>({ queryKey: ["/api/wms/stock-takes"] });
  const { data: warehouses } = useQuery<Warehouse[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });

  const { data: detail, refetch: refetchDetail } = useQuery<any>({
    queryKey: [`/api/wms/stock-takes/${selectedId}`],
    enabled: !!selectedId,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => { const r = await apiRequest("POST", "/api/wms/stock-takes", data); return r.json(); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-takes"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Stock Take Scheduled", description: "Lines auto-generated from warehouse stock." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const startMutation = useMutation({
    mutationFn: async (id: string) => { const r = await apiRequest("PATCH", `/api/wms/stock-takes/${id}/start`, {}); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-takes"] }); refetchDetail(); toast({ title: "Stock Take Started" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => { const r = await apiRequest("PATCH", `/api/wms/stock-takes/${id}/approve`, {}); return r.json(); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-takes"] }); refetchDetail(); toast({ title: "Stock Take Approved — ADJUSTMENT transactions created" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const countMutation = useMutation({
    mutationFn: async ({ lineId, countedQty }: any) => {
      const r = await apiRequest("PATCH", `/api/wms/stock-take-lines/${lineId}/count`, { countedQty, countedBy: conductedBy || "User" });
      return r.json();
    },
    onSuccess: () => { refetchDetail(); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setWarehouseId(""); setTakeType("CYCLE_COUNT"); setScheduledDate(format(new Date(), "yyyy-MM-dd")); setConductedBy(""); setRemarks("");
  }

  function handleCreate() {
    if (!warehouseId) { toast({ title: "Warehouse is required", variant: "destructive" }); return; }
    createMutation.mutate({ warehouseId, takeType, scheduledDate, conductedBy: conductedBy || null, remarks: remarks || null });
  }

  const lines = detail?.lines || [];
  const countedLines = lines.filter((l: any) => l.countedQty != null);
  const varianceLines = lines.filter((l: any) => l.status === "VARIANCE_FLAGGED");
  const progress = lines.length > 0 ? (countedLines.length / lines.length) * 100 : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Physical Stock Take</h1>
          <p className="text-muted-foreground">Schedule and execute cycle counts and physical inventory verification</p>
        </div>
        <Button onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-take">
          <Plus className="w-4 h-4 mr-2" />Schedule Stock Take
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total">{takes?.length || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Stock Takes</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-blue-600">{takes?.filter(t => t.status === "IN_PROGRESS").length || 0}</div><p className="text-xs text-muted-foreground mt-1">In Progress</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-amber-600">{takes?.filter(t => t.status === "PLANNED").length || 0}</div><p className="text-xs text-muted-foreground mt-1">Planned</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold text-green-600">{takes?.filter(t => t.status === "CLOSED").length || 0}</div><p className="text-xs text-muted-foreground mt-1">Closed</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-4">
          <Table data-testid="table-takes">
            <TableHeader>
              <TableRow>
                <TableHead>Take #</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Scheduled Date</TableHead>
                <TableHead>Conducted By</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : !takes?.length ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No stock takes scheduled</TableCell></TableRow>
              ) : takes.map(t => (
                <TableRow key={t.id} data-testid={`row-take-${t.id}`}>
                  <TableCell className="font-mono text-sm">{t.takeNumber}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.warehouseId)?.warehouseName || t.warehouseId}</TableCell>
                  <TableCell><Badge variant="outline">{t.takeType?.replace(/_/g, " ")}</Badge></TableCell>
                  <TableCell>{t.scheduledDate ? format(new Date(t.scheduledDate), "dd-MMM-yyyy") : "-"}</TableCell>
                  <TableCell>{t.conductedBy || "-"}</TableCell>
                  <TableCell><Badge className={STATUS_COLORS[t.status || "PLANNED"]}>{t.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => { setSelectedId(t.id); setSelectedDetail(t); setIsDetailOpen(true); }} data-testid={`button-view-${t.id}`}>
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
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Schedule New Stock Take</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Warehouse <span className="text-destructive">*</span></Label>
              <Select value={warehouseId} onValueChange={setWarehouseId} data-testid="select-warehouse">
                <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                <SelectContent>{warehouses?.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={takeType} onValueChange={setTakeType} data-testid="select-type">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CYCLE_COUNT">Cycle Count</SelectItem>
                    <SelectItem value="ANNUAL">Annual</SelectItem>
                    <SelectItem value="SPOT_CHECK">Spot Check</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Scheduled Date</Label>
                <Input type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} data-testid="input-date" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Conducted By</Label>
              <Input value={conductedBy} onChange={e => setConductedBy(e.target.value)} placeholder="Name of counter" data-testid="input-conducted-by" />
            </div>
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Optional..." data-testid="input-remarks" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-submit">
              {createMutation.isPending ? "Creating..." : "Create & Generate Lines"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>{detail?.takeNumber || "Stock Take"}</SheetTitle>
            <SheetDescription>{warehouses?.find(w => w.id === detail?.warehouseId)?.warehouseName} — {detail?.takeType?.replace(/_/g, " ")}</SheetDescription>
          </SheetHeader>
          <div className="py-4 space-y-4">
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Count Progress</span>
                <span className="text-muted-foreground">{countedLines.length} / {lines.length} items</span>
              </div>
              <Progress value={progress} className="h-2" data-testid="progress-count" />
              {varianceLines.length > 0 && (
                <div className="flex items-center gap-1 text-xs text-amber-600">
                  <AlertTriangle className="h-3 w-3" />
                  {varianceLines.length} item(s) with variances &gt;1%
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {detail?.status === "PLANNED" && (
                <Button onClick={() => startMutation.mutate(detail.id)} disabled={startMutation.isPending} data-testid="button-start">
                  {startMutation.isPending ? "Starting..." : "Start Count"}
                </Button>
              )}
              {(detail?.status === "IN_PROGRESS" || detail?.status === "COMPLETED") && (
                <Button onClick={() => approveMutation.mutate(detail.id)} disabled={approveMutation.isPending} variant="default" data-testid="button-approve">
                  {approveMutation.isPending ? "Approving..." : "Approve & Post Adjustments"}
                </Button>
              )}
            </div>

            {/* Lines Table */}
            <div className="border rounded-md overflow-auto">
              <Table data-testid="table-lines">
                <TableHeader>
                  <TableRow>
                    <TableHead>Grade</TableHead>
                    <TableHead className="text-right">System Qty</TableHead>
                    <TableHead className="text-right">Counted Qty</TableHead>
                    <TableHead className="text-right">Variance %</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!lines.length ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No lines — start stock take to load</TableCell></TableRow>
                  ) : lines.map((line: any) => {
                    const g = grades?.find(g => g.id === line.materialGradeId);
                    return (
                      <TableRow key={line.id} data-testid={`row-line-${line.id}`}>
                        <TableCell>{g?.gradeCode || "-"}</TableCell>
                        <TableCell className="text-right font-mono">{parseFloat(String(line.systemQty || 0)).toFixed(3)}</TableCell>
                        <TableCell className="text-right">
                          {detail?.status === "IN_PROGRESS" ? (
                            <Input
                              type="number"
                              className="w-24 text-right ml-auto h-7 text-xs"
                              defaultValue={line.countedQty || ""}
                              onBlur={e => {
                                if (e.target.value) countMutation.mutate({ lineId: line.id, countedQty: e.target.value });
                              }}
                              placeholder={String(parseFloat(String(line.systemQty || 0)).toFixed(3))}
                              data-testid={`input-count-${line.id}`}
                            />
                          ) : (
                            <span className="font-mono">{line.countedQty != null ? parseFloat(String(line.countedQty)).toFixed(3) : "—"}</span>
                          )}
                        </TableCell>
                        <TableCell className={cn("text-right font-mono text-sm", line.status === "VARIANCE_FLAGGED" ? "text-amber-600 font-semibold" : "")}>
                          {line.variancePct != null ? `${parseFloat(String(line.variancePct)).toFixed(2)}%` : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("text-xs", line.status === "VARIANCE_FLAGGED" ? "bg-amber-100 text-amber-800" : line.status === "COUNTED" ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground")}>
                            {line.status || "PENDING"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setIsCreateOpen(true)}
            data-testid="mobile-fab-create-stock-take"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
