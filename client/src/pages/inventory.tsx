import { useState, useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Package, AlertTriangle, TrendingUp, Warehouse, Search, BarChart3, BookOpen, ChevronRight } from "lucide-react";
import { differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import type { InventoryStock, Warehouse as WarehouseType, StorageLocation, MaterialGrade, HeatNumber } from "@shared/schema";

const AGE_BUCKETS = [
  { label: "0-30d", key: "age0_30", color: "#22c55e" },
  { label: "31-60d", key: "age31_60", color: "#eab308" },
  { label: "61-90d", key: "age61_90", color: "#f97316" },
  { label: ">90d", key: "age91plus", color: "#ef4444" },
];

function getAgeDays(stock: any, heatNumbers: any[]): number | null {
  const hn = heatNumbers?.find(h => h.id === stock.heatNumberId);
  if (!hn?.receiptDate) return null;
  return differenceInDays(new Date(), new Date(hn.receiptDate));
}

function AgeIndicator({ days }: { days: number | null }) {
  if (days == null) return <span className="text-muted-foreground text-xs">—</span>;
  if (days > 90) return <span className="flex items-center gap-1 text-xs text-red-600 font-semibold"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />{days}d</span>;
  if (days > 30) return <span className="flex items-center gap-1 text-xs text-amber-600"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />{days}d</span>;
  return <span className="text-xs text-muted-foreground">{days}d</span>;
}

export default function InventoryPage() {
  const isMobile = useIsMobile();
  const [tab, setTab] = useState("position");
  const [searchTerm, setSearchTerm] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("all");
  const [stockTypeFilter, setStockTypeFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [selectedStock, setSelectedStock] = useState<any | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { data: inventory, isLoading } = useQuery<InventoryStock[]>({ queryKey: ["/api/wms/inventory"] });
  const { data: warehouses } = useQuery<WarehouseType[]>({ queryKey: ["/api/wms/warehouses"] });
  const { data: grades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: heatNumbers } = useQuery<HeatNumber[]>({ queryKey: ["/api/wms/heat-numbers"] });
  const { data: agingData } = useQuery<any>({ queryKey: ["/api/analytics/inventory/aging"] });
  const { data: transactions } = useQuery<any[]>({
    queryKey: selectedStock ? [`/api/wms/transactions?heatNumberId=${selectedStock.heatNumberId}`] : ["/api/wms/transactions"],
    enabled: isDetailOpen && !!selectedStock,
  });

  const filteredInventory = useMemo(() => {
    if (!inventory) return [];
    return inventory.filter(s => {
      if (warehouseFilter !== "all" && s.warehouseId !== warehouseFilter) return false;
      if (stockTypeFilter !== "all" && s.stockType !== stockTypeFilter) return false;
      if (gradeFilter !== "all" && s.materialGradeId !== gradeFilter) return false;
      if (searchTerm) {
        const lower = searchTerm.toLowerCase();
        const hn = heatNumbers?.find(h => h.id === s.heatNumberId)?.heatNumber || "";
        const grade = grades?.find(g => g.id === s.materialGradeId)?.gradeCode || "";
        const uin = (s as any).uin || "";
        if (
          !hn.toLowerCase().includes(lower) && 
          !grade.toLowerCase().includes(lower) &&
          !uin.toLowerCase().includes(lower)
        ) return false;
      }
      return true;
    });
  }, [inventory, warehouseFilter, stockTypeFilter, gradeFilter, searchTerm, heatNumbers, grades]);

  // KPI stats
  const totalItems = filteredInventory.length;
  const totalQty = filteredInventory.reduce((s, i) => s + parseFloat(String(i.availableQuantity || 0)), 0);
  const slowMoving = filteredInventory.filter(s => { const d = getAgeDays(s, heatNumbers || []); return d != null && d > 90; }).length;
  const lowStock = filteredInventory.filter(s => parseFloat(String(s.availableQuantity || 0)) < 500).length;

  // Aging chart data computed from inventory
  const agingChartData = useMemo(() => {
    if (agingData?.byGrade) return agingData.byGrade;
    // Compute locally
    const byGrade: Record<string, any> = {};
    for (const s of (inventory || [])) {
      const g = grades?.find(gr => gr.id === s.materialGradeId)?.gradeCode || "Other";
      const days = getAgeDays(s, heatNumbers || []);
      const qty = parseFloat(String(s.availableQuantity || 0));
      if (!byGrade[g]) byGrade[g] = { grade: g, age0_30: 0, age31_60: 0, age61_90: 0, age91plus: 0 };
      if (days == null || days <= 30) byGrade[g].age0_30 += qty;
      else if (days <= 60) byGrade[g].age31_60 += qty;
      else if (days <= 90) byGrade[g].age61_90 += qty;
      else byGrade[g].age91plus += qty;
    }
    return Object.values(byGrade);
  }, [agingData, inventory, grades, heatNumbers]);

  // Valuation by warehouse
  const byWarehouse = useMemo(() => {
    const result: Record<string, { name: string; qty: number; items: number }> = {};
    for (const s of filteredInventory) {
      const wh = warehouses?.find(w => w.id === s.warehouseId)?.warehouseName || "Unknown";
      if (!result[s.warehouseId]) result[s.warehouseId] = { name: wh, qty: 0, items: 0 };
      result[s.warehouseId].qty += parseFloat(String(s.availableQuantity || 0));
      result[s.warehouseId].items++;
    }
    return Object.values(result);
  }, [filteredInventory, warehouses]);

  // Valuation by grade
  const byGrade = useMemo(() => {
    const result: Record<string, { name: string; qty: number; items: number }> = {};
    for (const s of filteredInventory) {
      const gr = grades?.find(g => g.id === s.materialGradeId)?.gradeCode || "Unknown";
      if (!result[s.materialGradeId || "x"]) result[s.materialGradeId || "x"] = { name: gr, qty: 0, items: 0 };
      result[s.materialGradeId || "x"].qty += parseFloat(String(s.availableQuantity || 0));
      result[s.materialGradeId || "x"].items++;
    }
    return Object.values(result).sort((a, b) => b.qty - a.qty).slice(0, 10);
  }, [filteredInventory, grades]);

  // By stock type
  const byStockType = useMemo(() => {
    const result: Record<string, { qty: number; items: number }> = {};
    for (const s of filteredInventory) {
      const t = s.stockType || "UNKNOWN";
      if (!result[t]) result[t] = { qty: 0, items: 0 };
      result[t].qty += parseFloat(String(s.availableQuantity || 0));
      result[t].items++;
    }
    return result;
  }, [filteredInventory]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Inventory</h1>
          <p className="text-muted-foreground">Stock position, aging analysis, and valuation summary</p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><Package className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold" data-testid="stat-total-items">{totalItems}</div><p className="text-xs text-muted-foreground">Total Stock Items</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold font-mono" data-testid="stat-total-qty">{totalQty.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div><p className="text-xs text-muted-foreground">Total Available Qty</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /><div><div className="text-xl font-bold text-amber-600" data-testid="stat-slow-moving">{slowMoving}</div><p className="text-xs text-muted-foreground">Slow Moving (&gt;90d)</p></div></div></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="flex items-center gap-2"><Warehouse className="h-4 w-4 text-muted-foreground" /><div><div className="text-xl font-bold text-red-600" data-testid="stat-low-stock">{lowStock}</div><p className="text-xs text-muted-foreground">Low Stock (&lt;500kg)</p></div></div></CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search heat # or grade..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
        </div>
        <Select value={warehouseFilter} onValueChange={setWarehouseFilter} data-testid="select-warehouse">
          <SelectTrigger className="w-44"><SelectValue placeholder="All Warehouses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Warehouses</SelectItem>
            {warehouses?.map(w => <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stockTypeFilter} onValueChange={setStockTypeFilter} data-testid="select-stock-type">
          <SelectTrigger className="w-44"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="RAW_MATERIAL">Raw Material</SelectItem>
            <SelectItem value="WIP">WIP</SelectItem>
            <SelectItem value="FINISHED_GOODS">Finished Goods</SelectItem>
          </SelectContent>
        </Select>
        <Select value={gradeFilter} onValueChange={setGradeFilter} data-testid="select-grade">
          <SelectTrigger className="w-44"><SelectValue placeholder="All Grades" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {grades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={tab} onValueChange={setTab} data-testid="tabs-inventory">
        <TabsList>
          <TabsTrigger value="position" data-testid="tab-position"><Package className="w-3.5 h-3.5 mr-1.5" />Stock Position</TabsTrigger>
          <TabsTrigger value="aging" data-testid="tab-aging"><BarChart3 className="w-3.5 h-3.5 mr-1.5" />Stock Aging</TabsTrigger>
          <TabsTrigger value="valuation" data-testid="tab-valuation"><BookOpen className="w-3.5 h-3.5 mr-1.5" />Valuation Summary</TabsTrigger>
        </TabsList>

        {/* TAB 1 — Stock Position */}
        <TabsContent value="position">
          <Card>
            <CardContent className="pt-4">
              {isMobile ? (
                <div className="-mx-6" data-testid="mobile-list-inventory">
                  {isLoading ? (
                    <div className="space-y-2 px-4">{[...Array(5)].map((_,i) => <div key={i} className="h-16 bg-muted/40 rounded-lg animate-pulse" />)}</div>
                  ) : filteredInventory.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">No items match your filters</div>
                  ) : filteredInventory.map(s => {
                    const hn = heatNumbers?.find(h => h.id === s.heatNumberId);
                    const grade = grades?.find(g => g.id === s.materialGradeId);
                    const wh = warehouses?.find(w => w.id === s.warehouseId);
                    const qty = parseFloat(String(s.availableQuantity || 0));
                    return (
                      <div
                        key={s.id}
                        className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                        onClick={() => { setSelectedStock(s); setIsDetailOpen(true); }}
                        data-testid={`card-stock-${s.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-[15px] font-medium font-mono text-foreground">{hn?.heatNumber || "—"}</span>
                            {s.stockStatus === "QC_HOLD" ? (
                              <Badge variant="destructive" className="text-xs">QC HOLD</Badge>
                            ) : s.stockStatus === "BLOCKED" ? (
                              <Badge className="bg-amber-100 text-amber-800 text-xs">BLOCKED</Badge>
                            ) : (
                              <Badge className="bg-green-100 text-green-800 text-xs">AVAIL</Badge>
                            )}
                          </div>
                          <p className="text-[13px] text-muted-foreground">{grade?.gradeCode || "—"} · {wh?.warehouseCode || "—"}</p>
                          <p className="text-[13px] font-mono text-muted-foreground">{qty.toLocaleString("en-IN", { maximumFractionDigits: 1 })} kg</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              ) : (
              <Table data-testid="table-inventory">
                <TableHeader>
                  <TableRow>
                    <TableHead>Heat Number</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Warehouse</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Available (kg)</TableHead>
                    <TableHead className="text-right">Lot Age</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
                  ) : filteredInventory.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No inventory items match your filters</TableCell></TableRow>
                  ) : filteredInventory.map(s => {
                    const hn = heatNumbers?.find(h => h.id === s.heatNumberId);
                    const grade = grades?.find(g => g.id === s.materialGradeId);
                    const wh = warehouses?.find(w => w.id === s.warehouseId);
                    const qty = parseFloat(String(s.availableQuantity || 0));
                    const days = getAgeDays(s, heatNumbers || []);
                    const isLow = qty < 500;
                    const isSlow = days != null && days > 90;
                    return (
                      <TableRow
                        key={s.id}
                        className="cursor-pointer"
                        onClick={() => { setSelectedStock(s); setIsDetailOpen(true); }}
                        data-testid={`row-stock-${s.id}`}
                      >
                        <TableCell>
                          <span className="font-mono text-sm">{hn?.heatNumber || "—"}</span>
                        </TableCell>
                        <TableCell>{grade?.gradeCode || "—"}</TableCell>
                        <TableCell>{wh?.warehouseCode || "—"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {(s.stockType || "").replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {s.stockStatus === "QC_HOLD" ? (
                            <Badge variant="destructive" className="text-xs">QC HOLD</Badge>
                          ) : s.stockStatus === "BLOCKED" ? (
                            <Badge className="bg-amber-100 text-amber-800 text-xs">BLOCKED</Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-800 text-xs">AVAILABLE</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          <div className="flex items-center justify-end gap-2">
                            {isLow && <Badge variant="destructive" className="text-xs">Low</Badge>}
                            {isSlow && <Badge className="bg-amber-100 text-amber-800 text-xs">Slow</Badge>}
                            {qty.toLocaleString("en-IN", { maximumFractionDigits: 3 })}
                          </div>
                        </TableCell>
                        <TableCell className="text-right"><AgeIndicator days={days} /></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2 — Stock Aging */}
        <TabsContent value="aging">
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Aging by Material Grade (kg)</CardTitle></CardHeader>
              <CardContent>
                {agingChartData.length === 0 ? (
                  <p className="text-center text-muted-foreground py-12">No inventory data for aging chart</p>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={agingChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val: any) => `${parseFloat(String(val)).toLocaleString()} kg`} />
                      <Legend />
                      {AGE_BUCKETS.map(bucket => (
                        <Bar key={bucket.key} dataKey={bucket.key} name={bucket.label} stackId="a" fill={bucket.color} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Aging summary table */}
            <Card>
              <CardHeader><CardTitle className="text-base">Aging Detail</CardTitle></CardHeader>
              <CardContent>
                <Table data-testid="table-aging">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Grade</TableHead>
                      <TableHead className="text-right">0-30d (kg)</TableHead>
                      <TableHead className="text-right">31-60d (kg)</TableHead>
                      <TableHead className="text-right">61-90d (kg)</TableHead>
                      <TableHead className="text-right text-red-600">&gt;90d (kg)</TableHead>
                      <TableHead className="text-right">Total (kg)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agingChartData.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground">No data</TableCell></TableRow>
                    ) : agingChartData.map((row: any) => {
                      const total = (row.age0_30 || 0) + (row.age31_60 || 0) + (row.age61_90 || 0) + (row.age91plus || 0);
                      return (
                        <TableRow key={row.grade} data-testid={`row-aging-${row.grade}`}>
                          <TableCell className="font-medium">{row.grade}</TableCell>
                          <TableCell className="text-right font-mono text-green-700">{parseFloat(String(row.age0_30 || 0)).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono text-yellow-700">{parseFloat(String(row.age31_60 || 0)).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono text-orange-700">{parseFloat(String(row.age61_90 || 0)).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono text-red-700 font-semibold">{parseFloat(String(row.age91plus || 0)).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-mono font-semibold">{total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3 — Valuation Summary */}
        <TabsContent value="valuation">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* By Warehouse */}
            <Card>
              <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Warehouse className="h-4 w-4" />By Warehouse</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {byWarehouse.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-4">No data</p>
                  ) : byWarehouse.map(w => (
                    <div key={w.name} className="flex justify-between items-center" data-testid={`val-wh-${w.name}`}>
                      <div>
                        <div className="text-sm font-medium">{w.name}</div>
                        <div className="text-xs text-muted-foreground">{w.items} item{w.items !== 1 ? "s" : ""}</div>
                      </div>
                      <div className="text-right font-mono text-sm font-semibold">{w.qty.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* By Material Grade */}
            <Card>
              <CardHeader><CardTitle className="text-sm">By Material Grade (Top 10)</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {byGrade.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-4">No data</p>
                  ) : byGrade.map(g => (
                    <div key={g.name} className="flex justify-between items-center" data-testid={`val-grade-${g.name}`}>
                      <div>
                        <div className="text-sm font-medium font-mono">{g.name}</div>
                        <div className="text-xs text-muted-foreground">{g.items} lot{g.items !== 1 ? "s" : ""}</div>
                      </div>
                      <div className="text-right font-mono text-sm font-semibold">{g.qty.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* By Stock Type */}
            <Card>
              <CardHeader><CardTitle className="text-sm">By Stock Type</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(byStockType).length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-4">No data</p>
                  ) : Object.entries(byStockType).map(([type, data]) => (
                    <div key={type} className="flex justify-between items-center" data-testid={`val-type-${type}`}>
                      <div>
                        <div className="text-sm font-medium">{type.replace(/_/g, " ")}</div>
                        <div className="text-xs text-muted-foreground">{data.items} item{data.items !== 1 ? "s" : ""}</div>
                      </div>
                      <div className="text-right font-mono text-sm font-semibold">{data.qty.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kg</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Side Sheet */}
      {selectedStock && (
        <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent side="right" className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>{heatNumbers?.find(h => h.id === selectedStock.heatNumberId)?.heatNumber || "Stock Detail"}</SheetTitle>
              <SheetDescription>
                {grades?.find(g => g.id === selectedStock.materialGradeId)?.gradeCode} — {(selectedStock.stockType || "").replace(/_/g, " ")}
              </SheetDescription>
            </SheetHeader>
            <div className="py-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Warehouse:</span> {warehouses?.find(w => w.id === selectedStock.warehouseId)?.warehouseName}</div>
                <div><span className="text-muted-foreground">Available:</span> <span className="font-semibold">{parseFloat(String(selectedStock.availableQuantity || 0)).toLocaleString()} kg</span></div>
                <div><span className="text-muted-foreground">Status:</span> {selectedStock.stockStatus || "AVAILABLE"}</div>
                <div><span className="text-muted-foreground">UOM:</span> {selectedStock.uom || "KG"}</div>
                <div><span className="text-muted-foreground">Lot Age:</span> <AgeIndicator days={getAgeDays(selectedStock, heatNumbers || [])} /></div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Transaction History</p>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {!transactions ? (
                    <p className="text-xs text-muted-foreground">Loading...</p>
                  ) : transactions.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No transactions</p>
                  ) : transactions.slice(0, 15).map(t => (
                    <div key={t.id} className="flex justify-between text-xs border-b pb-1 last:border-0">
                      <div><span className="font-mono">{t.transactionNumber}</span> <Badge variant="outline" className="text-xs ml-1">{(t.transactionType || "").replace(/_/g, " ")}</Badge></div>
                      <div className="text-right text-muted-foreground">{parseFloat(String(t.quantity || 0)).toLocaleString()} kg</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
