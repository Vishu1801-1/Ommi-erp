import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Download, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { MaterialGrade, Warehouse } from "@shared/schema";

const TXN_TYPES = ["GRN_RECEIPT", "PRODUCTION_ISSUE", "PRODUCTION_RECEIPT", "TRANSFER", "ADJUSTMENT", "SCRAP", "SALE"];

const TXN_COLORS: Record<string, string> = {
  GRN_RECEIPT: "text-green-600",
  PRODUCTION_ISSUE: "text-amber-600",
  PRODUCTION_RECEIPT: "text-blue-600",
  TRANSFER: "text-purple-600",
  ADJUSTMENT: "text-orange-600",
  SCRAP: "text-red-600",
  SALE: "text-teal-600",
};

const TXN_SIGN: Record<string, 1 | -1> = {
  GRN_RECEIPT: 1,
  PRODUCTION_RECEIPT: 1,
  TRANSFER: 1,
  PRODUCTION_ISSUE: -1,
  SCRAP: -1,
  SALE: -1,
  ADJUSTMENT: 1,
};

export default function StockLedgerPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [heatFilter, setHeatFilter] = useState("");
  const [gradeFilter, setGradeFilter] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data: transactions, isLoading } = useQuery<any[]>({ queryKey: ["/api/wms/transactions"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: warehouses } = useQuery<Warehouse[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: heatNumbers } = useQuery<any[]>({ queryKey: ["/api/wms/heat-numbers"] });

  const filtered = useMemo(() => {
    if (!transactions) return [];
    return transactions.filter(t => {
      if (fromDate && t.transactionDate && new Date(t.transactionDate) < new Date(fromDate)) return false;
      if (toDate && t.transactionDate && new Date(t.transactionDate) > new Date(toDate + "T23:59:59")) return false;
      if (heatFilter && t.heatNumberId !== heatFilter) return false;
      if (gradeFilter && t.materialGradeId !== gradeFilter) return false;
      if (warehouseFilter && t.fromWarehouseId !== warehouseFilter && t.toWarehouseId !== warehouseFilter) return false;
      if (typeFilter && t.transactionType !== typeFilter) return false;
      return true;
    }).sort((a, b) => new Date(b.transactionDate || 0).getTime() - new Date(a.transactionDate || 0).getTime());
  }, [transactions, fromDate, toDate, heatFilter, gradeFilter, warehouseFilter, typeFilter]);

  const receipts = filtered.filter(t => ["GRN_RECEIPT", "PRODUCTION_RECEIPT", "TRANSFER"].includes(t.transactionType)).reduce((s, t) => s + parseFloat(String(t.quantity || 0)), 0);
  const issues = filtered.filter(t => ["PRODUCTION_ISSUE", "SCRAP", "SALE"].includes(t.transactionType)).reduce((s, t) => s + parseFloat(String(t.quantity || 0)), 0);
  const netMovement = receipts - issues;

  function exportCSV() {
    const header = ["Txn #", "Date", "Type", "Heat #", "Grade", "From WH", "To WH", "Qty", "UOM", "Reference"].join(",");
    const rows = filtered.map(t => [
      t.transactionNumber, t.transactionDate ? format(new Date(t.transactionDate), "dd-MMM-yyyy") : "",
      t.transactionType, t.heatNumberId || "",
      grades?.find(g => g.id === t.materialGradeId)?.gradeCode || "",
      warehouses?.find(w => w.id === t.fromWarehouseId)?.warehouseCode || "",
      warehouses?.find(w => w.id === t.toWarehouseId)?.warehouseCode || "",
      t.quantity, t.uom || "KG", t.referenceNumber || ""
    ].join(","));
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `stock-ledger-${format(new Date(), "yyyyMMdd")}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Stock Ledger</h1>
          <p className="text-muted-foreground">Complete transaction history with filters and running balance</p>
        </div>
        <Button variant="outline" onClick={exportCSV} data-testid="button-export">
          <Download className="w-4 h-4 mr-2" />Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">From Date</Label>
              <Input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} data-testid="input-from-date" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">To Date</Label>
              <Input type="date" value={toDate} onChange={e => setToDate(e.target.value)} data-testid="input-to-date" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Heat Number</Label>
              <Select value={heatFilter || "_all"} onValueChange={v => setHeatFilter(v === "_all" ? "" : v)} data-testid="select-heat">
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">All Heat Numbers</SelectItem>
                  {heatNumbers?.map(h => <SelectItem key={h.id} value={h.id}>{h.heatNumber}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Material Grade</Label>
              <Select value={gradeFilter || "_all"} onValueChange={v => setGradeFilter(v === "_all" ? "" : v)} data-testid="select-grade">
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">All Grades</SelectItem>
                  {grades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Warehouse</Label>
              <Select value={warehouseFilter || "_all"} onValueChange={v => setWarehouseFilter(v === "_all" ? "" : v)} data-testid="select-warehouse">
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">All Warehouses</SelectItem>
                  {warehouses?.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Transaction Type</Label>
              <Select value={typeFilter || "_all"} onValueChange={v => setTypeFilter(v === "_all" ? "" : v)} data-testid="select-type">
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">All Types</SelectItem>
                  {TXN_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="pt-4 flex items-center gap-3"><TrendingUp className="h-5 w-5 text-green-600" /><div><div className="text-xl font-bold text-green-600" data-testid="stat-receipts">{receipts.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground">Total Receipts</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><TrendingDown className="h-5 w-5 text-red-600" /><div><div className="text-xl font-bold text-red-600" data-testid="stat-issues">{issues.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground">Total Issues</p></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><ArrowLeftRight className="h-5 w-5 text-blue-600" /><div><div className={cn("text-xl font-bold", netMovement >= 0 ? "text-green-600" : "text-red-600")} data-testid="stat-net">{netMovement >= 0 ? "+" : ""}{netMovement.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground">Net Movement</p></div></CardContent></Card>
      </div>

      {/* Ledger Table */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><BookOpen className="h-4 w-4" />Transactions ({filtered.length})</CardTitle></CardHeader>
        <CardContent>
          <Table data-testid="table-ledger" className="ledger-table aegis-table">
            <TableHeader>
              <TableRow className="group-header">
                <TableHead
                  colSpan={3}
                  style={{
                    background: "var(--sb)",
                    color: "var(--sb-ink2)",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    padding: "6px 16px",
                    borderBottom: "1px solid var(--sb-border)",
                  }}
                >
                  Transaction Reference
                </TableHead>
                <TableHead
                  colSpan={2}
                  style={{
                    background: "var(--sb)",
                    color: "var(--sb-ink2)",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    padding: "6px 16px",
                    borderBottom: "1px solid var(--sb-border)",
                  }}
                >
                  Material Info
                </TableHead>
                <TableHead
                  colSpan={4}
                  style={{
                    background: "var(--sb)",
                    color: "var(--sb-ink2)",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    padding: "6px 16px",
                    borderBottom: "1px solid var(--sb-border)",
                  }}
                >
                  Movement
                </TableHead>
              </TableRow>
              <TableRow>
                <TableHead>Transaction #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Heat Number</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>From Warehouse</TableHead>
                <TableHead>To Warehouse</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead>UOM</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No transactions match your filters</TableCell></TableRow>
              ) : filtered.slice(0, 200).map(t => (
                <TableRow
                  key={t.id}
                  className="cursor-pointer"
                  onClick={() => setExpanded(expanded === t.id ? null : t.id)}
                  data-testid={`row-txn-${t.id}`}
                >
                  <TableCell className="font-mono text-sm">{t.transactionNumber}</TableCell>
                  <TableCell>{t.transactionDate ? format(new Date(t.transactionDate), "dd-MMM-yyyy HH:mm") : "-"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={TXN_COLORS[t.transactionType] || ""}>
                      {(t.transactionType || "UNKNOWN").replace(/_/g, " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{t.heatNumberId ? heatNumbers?.find(h => h.id === t.heatNumberId)?.heatNumber || t.heatNumberId : "-"}</TableCell>
                  <TableCell>{grades?.find(g => g.id === t.materialGradeId)?.gradeCode || "-"}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.fromWarehouseId)?.warehouseCode || "-"}</TableCell>
                  <TableCell>{warehouses?.find(w => w.id === t.toWarehouseId)?.warehouseCode || "-"}</TableCell>
                  <TableCell className={cn("text-right font-mono", TXN_SIGN[t.transactionType] === -1 ? "text-red-600" : "text-green-600")}>
                    {TXN_SIGN[t.transactionType] === -1 ? "-" : "+"}{parseFloat(String(t.quantity || 0)).toLocaleString()}
                  </TableCell>
                  <TableCell>{t.uom || "KG"}</TableCell>
                  {expanded === t.id && (
                    <TableRow>
                      <TableCell colSpan={9} className="bg-muted/20 text-sm">
                        <div className="py-2 space-y-1 px-3">
                          {t.remarks && <div><span className="text-muted-foreground">Remarks:</span> {t.remarks}</div>}
                          {t.referenceNumber && <div><span className="text-muted-foreground">Reference:</span> {t.referenceNumber}</div>}
                          {t.status && <div><span className="text-muted-foreground">Status:</span> {t.status}</div>}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
