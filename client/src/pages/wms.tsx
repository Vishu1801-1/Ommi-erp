import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Package,
  Layers,
  Truck,
  Recycle,
  ClipboardList,
  Factory,
  Eye,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Scale,
  PackageCheck,
  PackageSearch,
  ClipboardEdit,
} from "lucide-react";

interface StockSummary {
  rawMaterial: { count: number; totalWeight: number; totalValue: number };
  wip: { count: number; totalWeight: number; totalValue: number };
  finishedGoods: { count: number; totalWeight: number; totalValue: number };
  scrap: { count: number; totalWeight: number; estimatedValue: number };
  recentTransactions: Array<{
    id: number;
    date: string;
    transactionNumber: string;
    type: string;
    quantityKg: number;
    heatNumber: string;
    reference: string;
  }>;
  totalTransactions: number;
}

interface HeatNumberEntry {
  id: number;
  heatNumber: string;
  materialGrade: string;
  qcStatus: string;
  availableWeight: number;
  availableBars: number;
}

const BY_PRODUCT_TYPES = [
  "KERF",
  "FLASH",
  "TURNINGS",
  "SCALE_LOSS",
  "END_PIECE",
  "OXIDE_SCALE",
] as const;

const SOURCE_STAGES = [
  "CUTTING",
  "FORGING",
  "HEAT_TREATMENT",
  "MACHINING",
  "SHOT_BLASTING",
] as const;

function getTransactionBadgeVariant(type: string): "default" | "secondary" | "destructive" | "outline" {
  switch (type) {
    case "GRN_RECEIPT":
      return "default";
    case "PRODUCTION_ISSUE":
      return "secondary";
    case "SCRAP":
    case "BY_PRODUCT":
      return "destructive";
    default:
      return "outline";
  }
}

function formatTransactionType(type: string | undefined | null): string {
  if (!type) return "UNKNOWN";
  return type.replace(/_/g, " ");
}

export default function WMSDashboard() {
  const { toast } = useToast();

  const [productionIssueOpen, setProductionIssueOpen] = useState(false);
  const [byProductOpen, setByProductOpen] = useState(false);

  const [piHeatNumberId, setPiHeatNumberId] = useState("");
  const [piQuantityKg, setPiQuantityKg] = useState("");
  const [piNumberOfPieces, setPiNumberOfPieces] = useState("");
  const [piRemarks, setPiRemarks] = useState("");

  const [bpType, setBpType] = useState("");
  const [bpSourceStage, setBpSourceStage] = useState("");
  const [bpHeatNumberId, setBpHeatNumberId] = useState("");
  const [bpGrossWeight, setBpGrossWeight] = useState("");
  const [bpIsRecoverable, setBpIsRecoverable] = useState(true);
  const [bpRemarks, setBpRemarks] = useState("");

  const { data: summary, isLoading: summaryLoading } = useQuery<StockSummary>({
    queryKey: ["/api/wms/stock-summary"],
  });

  const { data: qcHoldSummary } = useQuery<{ count: number; totalWeightKg: number }>({
    queryKey: ["/api/wms/qc-hold-summary"],
  });

  const { data: agingData } = useQuery<any>({
    queryKey: ["/api/analytics/inventory/aging"],
  });

  const { data: weightRecons } = useQuery<any[]>({
    queryKey: ["/api/wms/weight-reconciliations"],
  });

  const { data: stockTakes } = useQuery<any[]>({
    queryKey: ["/api/wms/stock-takes"],
  });

  const { data: recentTxns } = useQuery<any[]>({
    queryKey: ["/api/wms/transactions"],
  });

  const slowMovingCount = agingData?.grades?.reduce((sum: number, g: any) => sum + (g.age91plus || 0), 0) || 0;
  const pendingReconCount = weightRecons?.filter((r: any) => r.status === "DRAFT").length || 0;
  const openStockTakesCount = stockTakes?.filter((t: any) => ["PLANNED", "IN_PROGRESS"].includes(t.status)).length || 0;

  const { data: heatNumbers = [] } = useQuery<HeatNumberEntry[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const approvedHeatNumbers = heatNumbers.filter(
    (hn) => hn.qcStatus === "APPROVED" && hn.availableWeight > 0
  );

  const selectedPiHeatNumber = approvedHeatNumbers.find(
    (hn) => String(hn.id) === piHeatNumberId
  );

  const productionIssueMutation = useMutation({
    mutationFn: async (data: {
      heatNumberId: number;
      quantityKg: number;
      numberOfPieces: number;
      remarks: string;
    }) => {
      await apiRequest("POST", "/api/wms/production-issue", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-summary"] });
      toast({
        title: "Production Issue Recorded",
        description: "Material has been issued to the shop floor.",
      });
      resetProductionIssueForm();
      setProductionIssueOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record production issue.",
        variant: "destructive",
      });
    },
  });

  const byProductMutation = useMutation({
    mutationFn: async (data: {
      type: string;
      sourceStage: string;
      heatNumberId: number;
      grossWeightKg: number;
      isRecoverable: boolean;
      remarks: string;
    }) => {
      await apiRequest("POST", "/api/wms/by-products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-summary"] });
      toast({
        title: "By-Product Recorded",
        description: "By-product entry has been saved.",
      });
      resetByProductForm();
      setByProductOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record by-product.",
        variant: "destructive",
      });
    },
  });

  function resetProductionIssueForm() {
    setPiHeatNumberId("");
    setPiQuantityKg("");
    setPiNumberOfPieces("");
    setPiRemarks("");
  }

  function resetByProductForm() {
    setBpType("");
    setBpSourceStage("");
    setBpHeatNumberId("");
    setBpGrossWeight("");
    setBpIsRecoverable(true);
    setBpRemarks("");
  }

  function handleProductionIssueSubmit() {
    if (!piHeatNumberId || !piQuantityKg || !piNumberOfPieces) return;
    productionIssueMutation.mutate({
      heatNumberId: Number(piHeatNumberId),
      quantityKg: Number(piQuantityKg),
      numberOfPieces: Number(piNumberOfPieces),
      remarks: piRemarks,
    });
  }

  function handleByProductSubmit() {
    if (!bpType || !bpSourceStage || !bpHeatNumberId || !bpGrossWeight) return;
    byProductMutation.mutate({
      type: bpType,
      sourceStage: bpSourceStage,
      heatNumberId: Number(bpHeatNumberId),
      grossWeightKg: Number(bpGrossWeight),
      isRecoverable: bpIsRecoverable,
      remarks: bpRemarks,
    });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Stock Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time overview of raw material, WIP, finished goods, and scrap
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link href="/wms/goods-receipt">
            <Button variant="outline" data-testid="button-new-goods-receipt">
              <ClipboardList className="w-4 h-4 mr-2" />
              New Goods Receipt
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              resetProductionIssueForm();
              setProductionIssueOpen(true);
            }}
            data-testid="button-production-issue"
          >
            <Factory className="w-4 h-4 mr-2" />
            Production Issue
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              resetByProductForm();
              setByProductOpen(true);
            }}
            data-testid="button-record-by-product"
          >
            <Recycle className="w-4 h-4 mr-2" />
            Record By-Product
          </Button>
          <Link href="/wms/rm-stock">
            <Button variant="outline" data-testid="button-view-rm-stock">
              <Eye className="w-4 h-4 mr-2" />
              View RM Stock
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-5 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-32 mb-2" />
                  <Skeleton className="h-3 w-40" />
                  <Skeleton className="h-3 w-28 mt-1" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card data-testid="card-raw-material">
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Raw Material Stock
                </CardTitle>
                <Package className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-rm-weight">
                  {(summary?.rawMaterial.totalWeight ?? 0).toLocaleString()} kg
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.rawMaterial.count ?? 0} heat numbers
                </p>
                <p className="text-xs text-muted-foreground">
                  ₹{(summary?.rawMaterial.totalValue ?? 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-wip">
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  WIP (Work in Progress)
                </CardTitle>
                <Layers className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-wip-weight">
                  {(summary?.wip.totalWeight ?? 0).toLocaleString()} kg
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.wip.count ?? 0} items on shop floor
                </p>
                <p className="text-xs text-muted-foreground">
                  ₹{(summary?.wip.totalValue ?? 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-finished-goods">
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Finished Goods
                </CardTitle>
                <Truck className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-fg-weight">
                  {(summary?.finishedGoods.totalWeight ?? 0).toLocaleString()} kg
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.finishedGoods.count ?? 0} items ready for dispatch
                </p>
                <p className="text-xs text-muted-foreground">
                  ₹{(summary?.finishedGoods.totalValue ?? 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-scrap">
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Scrap / By-products
                </CardTitle>
                <Recycle className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-scrap-weight">
                  {(summary?.scrap.totalWeight ?? 0).toLocaleString()} kg
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.scrap.count ?? 0} entries
                </p>
                <p className="text-xs text-muted-foreground">
                  ₹{(summary?.scrap.estimatedValue ?? 0).toLocaleString()} est. value
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* QC Hold + Alert KPIs row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-qc-hold">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QC Hold</CardTitle>
            <ShieldAlert className="w-5 h-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600" data-testid="text-qc-hold-count">{qcHoldSummary?.count ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">{(qcHoldSummary?.totalWeightKg ?? 0).toLocaleString()} kg pending QC release</p>
          </CardContent>
        </Card>

        <Card data-testid="card-slow-moving">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Slow Moving (&gt;90d)</CardTitle>
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-slow-moving">{slowMovingCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Stock entries older than 90 days</p>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-recon">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weight Recon Pending</CardTitle>
            <Scale className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-recon">{pendingReconCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Unreviewed reconciliations</p>
          </CardContent>
        </Card>

        <Card data-testid="card-open-stock-takes">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Stock Takes</CardTitle>
            <ClipboardList className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-open-stock-takes">{openStockTakesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Planned or in progress</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { href: "/wms/production-issue", label: "Production Issue", Icon: Factory },
              { href: "/wms/fg-receipt", label: "FG Receipt", Icon: PackageCheck },
              { href: "/wms/stock-transfer", label: "Stock Transfer", Icon: ArrowLeftRight },
              { href: "/wms/scrap-sales", label: "Scrap Sales", Icon: Recycle },
              { href: "/wms/stock-take", label: "Stock Take", Icon: ClipboardEdit },
              { href: "/wms/by-products", label: "By-Products", Icon: PackageSearch },
            ].map(({ href, label, Icon }) => (
              <Link key={href} href={href}>
                <div className="flex flex-col items-center gap-2 p-3 rounded-md border hover-elevate cursor-pointer text-center" data-testid={`nav-link-${label.toLowerCase().replace(/\s+/g, "-")}`}>
                  <Icon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-xs font-medium">{label}</span>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-recent-transactions">
        <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0">
          <CardTitle className="text-lg font-semibold">
            Recent Stock Movements
          </CardTitle>
          <Badge variant="outline" data-testid="badge-total-transactions">
            {summary?.totalTransactions ?? 0} total
          </Badge>
        </CardHeader>
        <CardContent>
          {summaryLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !summary?.recentTransactions?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent transactions</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Transaction #</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty / Weight</TableHead>
                    <TableHead>Heat Number</TableHead>
                    <TableHead>Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.recentTransactions.map((txn, idx) => (
                    <TableRow
                      key={txn.id || idx}
                      data-testid={`row-transaction-${txn.id || idx}`}
                    >
                      <TableCell className="text-sm">
                        {txn.date
                          ? new Date(txn.date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {txn.transactionNumber || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getTransactionBadgeVariant(txn.type)}
                          data-testid={`badge-type-${txn.id || idx}`}
                        >
                          {formatTransactionType(txn.type)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {txn.quantityKg != null
                          ? txn.quantityKg.toLocaleString() + " kg"
                          : "—"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {txn.heatNumber || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {txn.reference || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={productionIssueOpen} onOpenChange={setProductionIssueOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Production Issue</DialogTitle>
            <DialogDescription>
              Issue raw material from stock to the shop floor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="pi-heat-number">Heat Number</Label>
              <Select
                value={piHeatNumberId}
                onValueChange={setPiHeatNumberId}
              >
                <SelectTrigger
                  id="pi-heat-number"
                  data-testid="select-pi-heat-number"
                >
                  <SelectValue placeholder="Select heat number" />
                </SelectTrigger>
                <SelectContent>
                  {approvedHeatNumbers.map((hn) => (
                    <SelectItem key={hn.id} value={String(hn.id)}>
                      {hn.heatNumber} — {hn.materialGrade} (
                      {hn.availableWeight.toLocaleString()} kg)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedPiHeatNumber && (
              <div className="rounded-md border p-3 space-y-1 text-sm bg-muted/30">
                <p>
                  <span className="text-muted-foreground">Grade:</span>{" "}
                  {selectedPiHeatNumber.materialGrade}
                </p>
                <p>
                  <span className="text-muted-foreground">Available Weight:</span>{" "}
                  {selectedPiHeatNumber.availableWeight.toLocaleString()} kg
                </p>
                <p>
                  <span className="text-muted-foreground">Available Bars:</span>{" "}
                  {selectedPiHeatNumber.availableBars}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="pi-quantity">Quantity (kg)</Label>
              <Input
                id="pi-quantity"
                type="number"
                min="0"
                max={selectedPiHeatNumber?.availableWeight ?? undefined}
                step="0.01"
                value={piQuantityKg}
                onChange={(e) => setPiQuantityKg(e.target.value)}
                placeholder="Enter quantity in kg"
                data-testid="input-pi-quantity"
              />
              {selectedPiHeatNumber &&
                Number(piQuantityKg) > selectedPiHeatNumber.availableWeight && (
                  <p className="text-xs text-destructive">
                    Cannot exceed available weight of{" "}
                    {selectedPiHeatNumber.availableWeight.toLocaleString()} kg
                  </p>
                )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pi-pieces">Number of Pieces</Label>
              <Input
                id="pi-pieces"
                type="number"
                min="0"
                step="1"
                value={piNumberOfPieces}
                onChange={(e) => setPiNumberOfPieces(e.target.value)}
                placeholder="Enter number of pieces"
                data-testid="input-pi-pieces"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pi-remarks">Remarks</Label>
              <Textarea
                id="pi-remarks"
                value={piRemarks}
                onChange={(e) => setPiRemarks(e.target.value)}
                placeholder="Optional remarks"
                data-testid="input-pi-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setProductionIssueOpen(false)}
              data-testid="button-pi-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleProductionIssueSubmit}
              disabled={
                productionIssueMutation.isPending ||
                !piHeatNumberId ||
                !piQuantityKg ||
                !piNumberOfPieces ||
                (selectedPiHeatNumber != null &&
                  Number(piQuantityKg) > selectedPiHeatNumber.availableWeight)
              }
              data-testid="button-pi-submit"
            >
              {productionIssueMutation.isPending ? "Submitting..." : "Issue Material"}
              {!productionIssueMutation.isPending && (
                <ArrowRight className="w-4 h-4 ml-2" />
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={byProductOpen} onOpenChange={setByProductOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record By-Product</DialogTitle>
            <DialogDescription>
              Record scrap or by-product generated during production.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="bp-type">By-Product Type</Label>
              <Select
                value={bpType}
                onValueChange={(val) => {
                  setBpType(val);
                  if (val === "SCALE_LOSS") {
                    setBpIsRecoverable(false);
                  } else {
                    setBpIsRecoverable(true);
                  }
                }}
              >
                <SelectTrigger id="bp-type" data-testid="select-bp-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {BY_PRODUCT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bp-source-stage">Source Stage</Label>
              <Select
                value={bpSourceStage}
                onValueChange={setBpSourceStage}
              >
                <SelectTrigger
                  id="bp-source-stage"
                  data-testid="select-bp-source-stage"
                >
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent>
                  {SOURCE_STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bp-heat-number">Heat Number</Label>
              <Select
                value={bpHeatNumberId}
                onValueChange={setBpHeatNumberId}
              >
                <SelectTrigger
                  id="bp-heat-number"
                  data-testid="select-bp-heat-number"
                >
                  <SelectValue placeholder="Select heat number" />
                </SelectTrigger>
                <SelectContent>
                  {heatNumbers.map((hn) => (
                    <SelectItem key={hn.id} value={String(hn.id)}>
                      {hn.heatNumber} — {hn.materialGrade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bp-gross-weight">Gross Weight (kg)</Label>
              <Input
                id="bp-gross-weight"
                type="number"
                min="0"
                step="0.01"
                value={bpGrossWeight}
                onChange={(e) => setBpGrossWeight(e.target.value)}
                placeholder="Enter weight in kg"
                data-testid="input-bp-gross-weight"
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="bp-is-recoverable"
                checked={bpIsRecoverable}
                onCheckedChange={(checked) =>
                  setBpIsRecoverable(checked === true)
                }
                data-testid="checkbox-bp-is-recoverable"
              />
              <Label htmlFor="bp-is-recoverable" className="cursor-pointer">
                Is Recoverable
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bp-remarks">Remarks</Label>
              <Textarea
                id="bp-remarks"
                value={bpRemarks}
                onChange={(e) => setBpRemarks(e.target.value)}
                placeholder="Optional remarks"
                data-testid="input-bp-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setByProductOpen(false)}
              data-testid="button-bp-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleByProductSubmit}
              disabled={
                byProductMutation.isPending ||
                !bpType ||
                !bpSourceStage ||
                !bpHeatNumberId ||
                !bpGrossWeight
              }
              data-testid="button-bp-submit"
            >
              {byProductMutation.isPending ? "Submitting..." : "Record By-Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
