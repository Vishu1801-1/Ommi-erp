import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, differenceInDays } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Package,
  Scale,
  Layers,
  Hash,
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Factory,
  ArrowRight,
} from "lucide-react";

interface RMStockEntry {
  id: string;
  warehouseId: string;
  materialGradeId: string;
  heatNumberId: string;
  stockType: string;
  quantity: string;
  uom: string;
  availableQuantity: string;
  reservedQuantity: string;
  totalValue: string;
  heatNumberCode: string;
  materialGradeName: string;
  qcStatus: string;
  receivedDate: string | null;
  supplierHeatNumber: string;
  chemistryMatch: boolean;
  uin: string;
  barMarkingStatus: string;
}

interface HeatTraceability {
  heatNumber: {
    id: string;
    heatNumber: string;
    supplierHeatNumber: string;
    receivedWeight: string;
    availableWeight: string;
    qcStatus: string;
    chemistryActuals: Record<string, number> | null;
    receiptDate: string | null;
    [key: string]: unknown;
  };
  materialGrade: {
    gradeName: string;
    gradeCode: string;
    [key: string]: unknown;
  } | null;
  currentStock: Array<{
    id: string;
    quantity: string;
    availableQuantity: string;
    stockType: string;
    [key: string]: unknown;
  }>;
  transactions: Array<{
    id: string | number;
    transactionNumber: string;
    transactionType: string;
    transactionDate: string;
    quantity: string;
    status: string;
    [key: string]: unknown;
  }>;
  byProducts: Array<{
    id: string | number;
    type: string;
    grossWeight: string;
    sourceStage: string;
    [key: string]: unknown;
  }>;
  summary: {
    receivedWeight: number;
    availableWeight: number;
    issuedWeight: number;
    byProductWeight: number;
  };
}

interface HeatNumberEntry {
  id: number;
  heatNumber: string;
  materialGrade: string;
  qcStatus: string;
  availableWeight: number;
  availableBars: number;
}

function qcBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "APPROVED": return "default";
    case "PENDING": return "secondary";
    case "REJECTED": return "destructive";
    default: return "outline";
  }
}

function qcBadgeClass(status: string): string {
  switch (status) {
    case "APPROVED": return "bg-emerald-600 dark:bg-emerald-700";
    case "PENDING": return "bg-amber-500 dark:bg-amber-600";
    case "REJECTED": return "bg-red-600 dark:bg-red-700";
    default: return "";
  }
}

export default function RMStock() {
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [qcFilter, setQcFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [issueHeatNumberId, setIssueHeatNumberId] = useState("");
  const [issueQty, setIssueQty] = useState("");
  const [issuePieces, setIssuePieces] = useState("");
  const [issueRemarks, setIssueRemarks] = useState("");

  const { data: rawStock = [], isLoading } = useQuery<RMStockEntry[]>({
    queryKey: ["/api/wms/rm-stock"],
  });

  const { data: heatNumbers = [] } = useQuery<HeatNumberEntry[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const sortedAndFiltered = useMemo(() => {
    let items = [...rawStock];

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      items = items.filter(
        (s) =>
          s.heatNumberCode?.toLowerCase().includes(lower) ||
          s.materialGradeName?.toLowerCase().includes(lower) ||
          s.uin?.toLowerCase().includes(lower)
      );
    }

    if (qcFilter !== "all") {
      items = items.filter((s) => s.qcStatus === qcFilter);
    }

    if (stockFilter === "IN_STOCK") {
      items = items.filter((s) => parseFloat(s.availableQuantity || "0") > 0);
    } else if (stockFilter === "DEPLETED") {
      items = items.filter((s) => parseFloat(s.availableQuantity || "0") === 0);
    }

    items.sort((a, b) => {
      const da = a.receivedDate ? new Date(a.receivedDate).getTime() : 0;
      const db = b.receivedDate ? new Date(b.receivedDate).getTime() : 0;
      return da - db;
    });

    return items;
  }, [rawStock, searchTerm, qcFilter, stockFilter]);

  const summaryStats = useMemo(() => {
    const totalWeight = rawStock.reduce(
      (sum, s) => sum + parseFloat(s.quantity || "0"),
      0
    );
    const uniqueHeats = new Set(rawStock.map((s) => s.heatNumberId)).size;
    const uniqueGrades = new Set(rawStock.map((s) => s.materialGradeName)).size;
    return { totalWeight, uniqueHeats, uniqueGrades };
  }, [rawStock]);

  const selectedIssueHeat = heatNumbers.find(
    (hn) => String(hn.id) === issueHeatNumberId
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
      queryClient.invalidateQueries({ queryKey: ["/api/wms/rm-stock"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wms/heat-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wms/stock-summary"] });
      toast({
        title: "Production Issue Recorded",
        description: "Material has been issued to the shop floor.",
      });
      resetIssueForm();
      setIssueDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record production issue.",
        variant: "destructive",
      });
    },
  });

  function resetIssueForm() {
    setIssueHeatNumberId("");
    setIssueQty("");
    setIssuePieces("");
    setIssueRemarks("");
  }

  function openIssueDialog(heatNumberId: string) {
    const hn = heatNumbers.find((h) => String(h.id) === heatNumberId);
    if (hn) {
      setIssueHeatNumberId(String(hn.id));
    } else {
      setIssueHeatNumberId("");
    }
    setIssueQty("");
    setIssuePieces("");
    setIssueRemarks("");
    setIssueDialogOpen(true);
  }

  function handleIssueSubmit() {
    if (!issueHeatNumberId || !issueQty || !issuePieces) return;
    productionIssueMutation.mutate({
      heatNumberId: Number(issueHeatNumberId),
      quantityKg: Number(issueQty),
      numberOfPieces: Number(issuePieces),
      remarks: issueRemarks,
    });
  }

  function getAge(receivedDate: string | null): number {
    if (!receivedDate) return 0;
    return differenceInDays(new Date(), new Date(receivedDate));
  }

  function isLowStock(item: RMStockEntry): boolean {
    const total = parseFloat(item.quantity || "0");
    const available = parseFloat(item.availableQuantity || "0");
    if (total <= 0) return false;
    return available / total < 0.2 && available > 0;
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-[1440px]">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-5 w-32 mb-3" />
                <Skeleton className="h-8 w-24 mb-1" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Skeleton className="h-12 w-full" />
        <Card>
          <CardContent className="p-4">
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1440px]">
      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          data-testid="text-page-title"
        >
          Raw Material Stock
        </h1>
        <p className="text-sm text-muted-foreground mt-1" data-testid="text-page-subtitle">
          Stock organized by material grade and heat number (FIFO order)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="hover-elevate" data-testid="card-summary-weight">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                Total RM Weight
              </span>
              <Scale className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p
              className="text-2xl font-bold tracking-tight"
              data-testid="text-summary-weight"
            >
              {summaryStats.totalWeight.toLocaleString()} kg
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-summary-heats">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                Heat Numbers
              </span>
              <Hash className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p
              className="text-2xl font-bold tracking-tight"
              data-testid="text-summary-heats"
            >
              {summaryStats.uniqueHeats}
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-summary-grades">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">
                Material Grades
              </span>
              <Layers className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p
              className="text-2xl font-bold tracking-tight"
              data-testid="text-summary-grades"
            >
              {summaryStats.uniqueGrades}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-wrap">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search heat# or grade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>

        <Select value={qcFilter} onValueChange={setQcFilter}>
          <SelectTrigger className="w-full sm:w-44" data-testid="select-qc-status">
            <SelectValue placeholder="QC Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All QC Status</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <Select value={stockFilter} onValueChange={setStockFilter}>
          <SelectTrigger className="w-full sm:w-44" data-testid="select-stock-status">
            <SelectValue placeholder="Stock Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stock</SelectItem>
            <SelectItem value="IN_STOCK">In Stock</SelectItem>
            <SelectItem value="DEPLETED">Depleted</SelectItem>
          </SelectContent>
        </Select>

        <Badge variant="secondary" data-testid="badge-count">
          {sortedAndFiltered.length} items
        </Badge>
      </div>

      <Card data-testid="card-stock-table">
        <ScrollArea className="w-full">
          <div className="min-w-[1200px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[30px]" />
                  <TableHead className="w-[100px]">UIN</TableHead>
                  <TableHead className="w-[120px]">Heat Number</TableHead>
                  <TableHead className="w-[120px]">Supplier Heat #</TableHead>
                  <TableHead className="w-[100px]">Material Grade</TableHead>
                  <TableHead className="w-[120px]">Marking Status</TableHead>
                  <TableHead className="w-[100px]">Received Date</TableHead>
                  <TableHead className="w-[100px]">QC Status</TableHead>
                  <TableHead className="w-[110px] text-right">Total Weight</TableHead>
                  <TableHead className="w-[120px] text-right">Available Weight</TableHead>
                  <TableHead className="w-[70px] text-right">Age</TableHead>
                  <TableHead className="w-[80px] text-center">Chemistry</TableHead>
                  <TableHead className="w-[100px] text-right">Value</TableHead>
                  <TableHead className="w-[80px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAndFiltered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={12}
                      className="text-center py-16 text-muted-foreground"
                    >
                      <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                      <p className="text-sm font-medium mb-1">
                        No raw material in stock
                      </p>
                      <p className="text-xs">
                        Create a Goods Receipt to add stock.
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedAndFiltered.map((item) => {
                    const available = parseFloat(item.availableQuantity || "0");
                    const total = parseFloat(item.quantity || "0");
                    const value = parseFloat(item.totalValue || "0");
                    const age = getAge(item.receivedDate);
                    const low = isLowStock(item);
                    const isExpanded = expandedRow === item.id;

                    return (
                      <Collapsible
                        key={item.id}
                        open={isExpanded}
                        onOpenChange={(open) =>
                          setExpandedRow(open ? item.id : null)
                        }
                        asChild
                      >
                        <>
                          <CollapsibleTrigger asChild>
                            <TableRow
                              className={`cursor-pointer hover-elevate ${
                                low
                                  ? "bg-amber-50/60 dark:bg-amber-950/20"
                                  : item.barMarkingStatus === "PENDING"
                                  ? "border-l-4 border-l-amber-500"
                                  : ""
                              }`}
                              data-testid={`row-stock-${item.id}`}
                            >
                              <TableCell className="w-[30px]">
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                )}
                              </TableCell>
                              <TableCell data-testid={`text-uin-${item.id}`}>
                                {item.uin ? (
                                  <Badge variant="outline" className="font-mono bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800">
                                    {item.uin}
                                  </Badge>
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell
                                className="font-mono text-sm font-medium"
                                data-testid={`text-heat-number-${item.id}`}
                              >
                                {item.heatNumberCode || "-"}
                              </TableCell>
                              <TableCell
                                className="text-sm text-muted-foreground"
                                data-testid={`text-supplier-heat-${item.id}`}
                              >
                                {item.supplierHeatNumber || "-"}
                              </TableCell>
                              <TableCell
                                className="text-sm font-medium"
                                data-testid={`text-grade-${item.id}`}
                              >
                                {item.materialGradeName || "-"}
                              </TableCell>
                              <TableCell data-testid={`text-marking-status-${item.id}`}>
                                {item.barMarkingStatus === "DONE" ? (
                                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800">
                                    DONE
                                  </Badge>
                                ) : (
                                  <Badge className="bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800">
                                    PENDING MARKING
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell
                                className="text-sm"
                                data-testid={`text-received-date-${item.id}`}
                              >
                                {item.receivedDate
                                  ? format(new Date(item.receivedDate), "dd MMM yyyy")
                                  : "-"}
                              </TableCell>
                              <TableCell data-testid={`text-qc-status-${item.id}`}>
                                <Badge
                                  variant={qcBadgeVariant(item.qcStatus)}
                                  className={qcBadgeClass(item.qcStatus)}
                                >
                                  {item.qcStatus || "N/A"}
                                </Badge>
                              </TableCell>
                              <TableCell
                                className="text-sm text-right tabular-nums"
                                data-testid={`text-total-weight-${item.id}`}
                              >
                                {total.toLocaleString()} kg
                              </TableCell>
                              <TableCell
                                className={`text-sm text-right tabular-nums font-semibold ${
                                  available > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                                data-testid={`text-available-weight-${item.id}`}
                              >
                                {available.toLocaleString()} kg
                              </TableCell>
                              <TableCell
                                className="text-sm text-right tabular-nums text-muted-foreground"
                                data-testid={`text-age-${item.id}`}
                              >
                                {age}d
                              </TableCell>
                              <TableCell
                                className="text-center"
                                data-testid={`text-chemistry-${item.id}`}
                              >
                                {item.chemistryMatch === true ? (
                                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" />
                                ) : item.chemistryMatch === false ? (
                                  <X className="w-4 h-4 text-red-600 dark:text-red-400 mx-auto" />
                                ) : (
                                  <span className="text-muted-foreground text-xs">-</span>
                                )}
                              </TableCell>
                              <TableCell
                                className="text-sm text-right tabular-nums"
                                data-testid={`text-value-${item.id}`}
                              >
                                {value > 0
                                  ? `₹${value.toLocaleString()}`
                                  : "-"}
                              </TableCell>
                              <TableCell>
                                {available > 0 && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openIssueDialog(item.heatNumberId);
                                    }}
                                    data-testid={`button-issue-${item.id}`}
                                  >
                                    <Factory className="w-3 h-3 mr-1" />
                                    Issue
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          </CollapsibleTrigger>
                          <CollapsibleContent asChild>
                            <TableRow data-testid={`row-detail-${item.id}`}>
                              <TableCell colSpan={12} className="p-0">
                                <HeatDetailPanel heatNumberId={item.heatNumberId} />
                              </TableCell>
                            </TableRow>
                          </CollapsibleContent>
                        </>
                      </Collapsible>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </Card>

      <Dialog open={issueDialogOpen} onOpenChange={setIssueDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Production Issue</DialogTitle>
            <DialogDescription>
              Issue raw material to the production floor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="issue-heat-number">Heat Number</Label>
              <Select
                value={issueHeatNumberId}
                onValueChange={setIssueHeatNumberId}
              >
                <SelectTrigger
                  id="issue-heat-number"
                  data-testid="select-issue-heat-number"
                >
                  <SelectValue placeholder="Select heat number" />
                </SelectTrigger>
                <SelectContent>
                  {heatNumbers
                    .filter(
                      (hn) =>
                        hn.qcStatus === "APPROVED" && hn.availableWeight > 0
                    )
                    .map((hn) => (
                      <SelectItem key={hn.id} value={String(hn.id)}>
                        {hn.heatNumber} — {hn.materialGrade} (
                        {hn.availableWeight.toLocaleString()} kg)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {selectedIssueHeat && (
              <div className="rounded-md border p-3 space-y-1 text-sm bg-muted/30">
                <p>
                  <span className="text-muted-foreground">Grade:</span>{" "}
                  {selectedIssueHeat.materialGrade}
                </p>
                <p>
                  <span className="text-muted-foreground">Available:</span>{" "}
                  {selectedIssueHeat.availableWeight.toLocaleString()} kg
                </p>
                <p>
                  <span className="text-muted-foreground">Bars:</span>{" "}
                  {selectedIssueHeat.availableBars}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="issue-qty">Quantity (kg)</Label>
              <Input
                id="issue-qty"
                type="number"
                min="0"
                max={selectedIssueHeat?.availableWeight ?? undefined}
                step="0.01"
                value={issueQty}
                onChange={(e) => setIssueQty(e.target.value)}
                placeholder="Enter quantity in kg"
                data-testid="input-issue-qty"
              />
              {selectedIssueHeat &&
                Number(issueQty) > selectedIssueHeat.availableWeight && (
                  <p className="text-xs text-destructive">
                    Cannot exceed available weight of{" "}
                    {selectedIssueHeat.availableWeight.toLocaleString()} kg
                  </p>
                )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="issue-pieces">Number of Pieces</Label>
              <Input
                id="issue-pieces"
                type="number"
                min="0"
                step="1"
                value={issuePieces}
                onChange={(e) => setIssuePieces(e.target.value)}
                placeholder="Enter number of pieces"
                data-testid="input-issue-pieces"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="issue-remarks">Remarks</Label>
              <Input
                id="issue-remarks"
                value={issueRemarks}
                onChange={(e) => setIssueRemarks(e.target.value)}
                placeholder="Optional remarks"
                data-testid="input-issue-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIssueDialogOpen(false)}
              data-testid="button-issue-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleIssueSubmit}
              disabled={
                productionIssueMutation.isPending ||
                !issueHeatNumberId ||
                !issueQty ||
                !issuePieces ||
                (selectedIssueHeat != null &&
                  Number(issueQty) > selectedIssueHeat.availableWeight)
              }
              data-testid="button-issue-submit"
            >
              {productionIssueMutation.isPending
                ? "Submitting..."
                : "Issue Material"}
              {!productionIssueMutation.isPending && (
                <ArrowRight className="w-4 h-4 ml-2" />
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HeatDetailPanel({ heatNumberId }: { heatNumberId: string }) {
  const { data, isLoading } = useQuery<HeatTraceability>({
    queryKey: ["/api/wms/heat-traceability", heatNumberId],
    enabled: !!heatNumberId,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-3 bg-muted/20">
        <Skeleton className="h-5 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-4 text-sm text-muted-foreground bg-muted/20">
        No traceability data available.
      </div>
    );
  }

  const { summary, transactions, byProducts, heatNumber, materialGrade } = data;
  const chemistryActuals = heatNumber.chemistryActuals;

  return (
    <div className="p-4 space-y-4 bg-muted/20 border-t" data-testid={`panel-detail-${heatNumberId}`}>
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm font-semibold">
          {heatNumber.heatNumber}
        </span>
        {materialGrade && (
          <Badge variant="outline">
            {materialGrade.gradeName || materialGrade.gradeCode}
          </Badge>
        )}
        {heatNumber.supplierHeatNumber && (
          <span className="text-xs text-muted-foreground">
            Supplier: {heatNumber.supplierHeatNumber}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-md border p-3 bg-background">
          <p className="text-xs text-muted-foreground mb-1">Received</p>
          <p className="text-sm font-semibold" data-testid={`text-detail-received-${heatNumberId}`}>
            {summary.receivedWeight.toLocaleString()} kg
          </p>
        </div>
        <div className="rounded-md border p-3 bg-background">
          <p className="text-xs text-muted-foreground mb-1">Issued</p>
          <p className="text-sm font-semibold" data-testid={`text-detail-issued-${heatNumberId}`}>
            {summary.issuedWeight.toLocaleString()} kg
          </p>
        </div>
        <div className="rounded-md border p-3 bg-background">
          <p className="text-xs text-muted-foreground mb-1">Available</p>
          <p
            className={`text-sm font-semibold ${
              summary.availableWeight > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
            data-testid={`text-detail-available-${heatNumberId}`}
          >
            {summary.availableWeight.toLocaleString()} kg
          </p>
        </div>
        <div className="rounded-md border p-3 bg-background">
          <p className="text-xs text-muted-foreground mb-1">By-Products</p>
          <p className="text-sm font-semibold" data-testid={`text-detail-byproduct-${heatNumberId}`}>
            {summary.byProductWeight.toLocaleString()} kg
          </p>
        </div>
      </div>

      {chemistryActuals && Object.keys(chemistryActuals).length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-2">
            Chemistry Actuals
          </p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(chemistryActuals).map(([element, value]) => (
              <Badge key={element} variant="outline" className="font-mono text-xs">
                {element}: {Number(value).toFixed(3)}%
              </Badge>
            ))}
          </div>
        </div>
      )}

      {transactions.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-2">
            Transaction History ({transactions.length})
          </p>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Transaction #</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Date</TableHead>
                  <TableHead className="text-xs text-right">Qty (kg)</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.slice(0, 10).map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="text-xs font-mono">
                      {txn.transactionNumber}
                    </TableCell>
                    <TableCell className="text-xs">
                      {txn.transactionType?.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-xs">
                      {txn.transactionDate
                        ? format(
                            new Date(txn.transactionDate),
                            "dd MMM yyyy"
                          )
                        : "-"}
                    </TableCell>
                    <TableCell className="text-xs text-right tabular-nums">
                      {parseFloat(txn.quantity || "0").toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {txn.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {byProducts.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-2">
            By-Products ({byProducts.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {byProducts.map((bp) => (
              <Badge key={bp.id} variant="secondary" className="text-xs">
                {bp.type?.replace(/_/g, " ")} —{" "}
                {parseFloat(bp.grossWeight || "0").toLocaleString()} kg (
                {bp.sourceStage?.replace(/_/g, " ")})
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
