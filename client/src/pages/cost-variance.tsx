import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/kpi-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Calculator,
  Package,
  FileText,
  ChevronDown,
  ChevronUp,
  Filter,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import type { Product } from "@shared/schema";

interface CostVarianceItem {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  quotationNumber: string;
  quotationDate: string;
  jobCardNumber: string | null;
  quotedRmCost: number;
  actualRmCost: number;
  quotedMfgCost: number;
  actualMfgCost: number;
  quotedPostCost: number;
  actualPostCost: number;
  quotedTotal: number;
  actualTotal: number;
  variance: number;
  variancePercent: number;
}

interface CostVarianceData {
  summary: {
    totalQuotedRmCost: number;
    totalActualRmCost: number;
    totalQuotedMfgCost: number;
    totalActualMfgCost: number;
    totalQuotedPostCost: number;
    totalActualPostCost: number;
    totalQuotedCost: number;
    totalActualCost: number;
    overallVariance: number;
    variancePercent: number;
    recordCount: number;
  };
  items: CostVarianceItem[];
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatPercent(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function VarianceBadge({ variance, percent }: { variance: number; percent: number }) {
  if (Math.abs(percent) < 1) {
    return (
      <Badge variant="secondary" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        On Target
      </Badge>
    );
  }
  
  if (variance > 0) {
    return (
      <Badge className="gap-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
        <TrendingUp className="h-3 w-3" />
        {formatPercent(percent)}
      </Badge>
    );
  }
  
  return (
    <Badge className="gap-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
      <TrendingDown className="h-3 w-3" />
      {formatPercent(percent)}
    </Badge>
  );
}

export default function CostVariancePage() {
  const [productId, setProductId] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const queryString = new URLSearchParams();
  if (productId) queryString.set("productId", productId);
  if (fromDate) queryString.set("fromDate", fromDate);
  if (toDate) queryString.set("toDate", toDate);

  const { data, isLoading, refetch } = useQuery<CostVarianceData>({
    queryKey: ["/api/analytics/cost-variance", productId, fromDate, toDate],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/cost-variance?${queryString.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch data");
      return response.json();
    },
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const toggleRow = (id: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const chartData = [
    {
      category: "Raw Material",
      quoted: data?.summary.totalQuotedRmCost || 0,
      actual: data?.summary.totalActualRmCost || 0,
    },
    {
      category: "Manufacturing",
      quoted: data?.summary.totalQuotedMfgCost || 0,
      actual: data?.summary.totalActualMfgCost || 0,
    },
    {
      category: "Post-Process",
      quoted: data?.summary.totalQuotedPostCost || 0,
      actual: data?.summary.totalActualPostCost || 0,
    },
  ];

  const clearFilters = () => {
    setProductId("");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">
            Cost Variance Analysis
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare quoted costs vs actual production costs
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="gap-2" data-testid="button-toggle-filters">
            <Filter className="h-4 w-4" />
            Filters
            {filtersOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Product</Label>
                  <Select value={productId || "_all"} onValueChange={(value) => setProductId(value === "_all" ? "" : value)}>
                    <SelectTrigger data-testid="select-product">
                      <SelectValue placeholder="All Products" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_all">All Products</SelectItem>
                      {products?.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.partNumber} - {p.partName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>From Date</Label>
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    data-testid="input-from-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label>To Date</Label>
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    data-testid="input-to-date"
                  />
                </div>
                <div className="flex items-end">
                  <Button variant="ghost" onClick={clearFilters} data-testid="button-clear-filters">
                    Clear All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : data?.summary.recordCount === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Variance Data Available</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Cost variance analysis requires both quotation costings and actual production
              costings linked to the same quotation lines. Complete some production runs
              with actual cost tracking to see variance data here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="Total Quoted"
              value={formatCurrency(data?.summary.totalQuotedCost || 0)}
              icon={FileText}
              subtitle={`${data?.summary.recordCount || 0} records`}
              testId="kpi-total-quoted"
            />
            <KPICard
              title="Total Actual"
              value={formatCurrency(data?.summary.totalActualCost || 0)}
              icon={Calculator}
              trend={
                data?.summary.overallVariance !== undefined
                  ? {
                      value: Math.abs(data.summary.variancePercent),
                      isPositive: data.summary.overallVariance <= 0,
                    }
                  : undefined
              }
              testId="kpi-total-actual"
            />
            <KPICard
              title="Overall Variance"
              value={formatCurrency(data?.summary.overallVariance || 0)}
              icon={data?.summary.overallVariance && data.summary.overallVariance > 0 ? TrendingUp : TrendingDown}
              subtitle={formatPercent(data?.summary.variancePercent || 0)}
              testId="kpi-overall-variance"
            />
            <KPICard
              title="Products Analyzed"
              value={data?.summary.recordCount || 0}
              icon={Package}
              testId="kpi-products-analyzed"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Variance by Cost Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="category" className="text-xs fill-muted-foreground" />
                    <YAxis className="text-xs fill-muted-foreground" tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Legend />
                    <Bar dataKey="quoted" name="Quoted" fill="hsl(220, 70%, 55%)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" name="Actual" fill="hsl(30, 100%, 55%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">Variance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      label: "Raw Material Cost",
                      quoted: data?.summary.totalQuotedRmCost || 0,
                      actual: data?.summary.totalActualRmCost || 0,
                    },
                    {
                      label: "Manufacturing Cost",
                      quoted: data?.summary.totalQuotedMfgCost || 0,
                      actual: data?.summary.totalActualMfgCost || 0,
                    },
                    {
                      label: "Post-Process Cost",
                      quoted: data?.summary.totalQuotedPostCost || 0,
                      actual: data?.summary.totalActualPostCost || 0,
                    },
                    {
                      label: "Total Cost",
                      quoted: data?.summary.totalQuotedCost || 0,
                      actual: data?.summary.totalActualCost || 0,
                    },
                  ].map((row) => {
                    const variance = row.actual - row.quoted;
                    const percent = row.quoted > 0 ? (variance / row.quoted) * 100 : 0;
                    return (
                      <div key={row.label} className="flex items-center justify-between py-2 border-b last:border-0">
                        <span className="font-medium">{row.label}</span>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Quoted</div>
                            <div className="font-medium">{formatCurrency(row.quoted)}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Actual</div>
                            <div className="font-medium">{formatCurrency(row.actual)}</div>
                          </div>
                          <div className="w-24">
                            <VarianceBadge variance={variance} percent={percent} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium">Detailed Variance by Product</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Quotation</TableHead>
                    <TableHead>Job Card</TableHead>
                    <TableHead className="text-right">Quoted Total</TableHead>
                    <TableHead className="text-right">Actual Total</TableHead>
                    <TableHead className="text-right">Variance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.items.map((item) => {
                    const isExpanded = expandedRows.has(item.id);
                    return (
                      <>
                        <TableRow
                          key={item.id}
                          className="cursor-pointer hover-elevate"
                          onClick={() => toggleRow(item.id)}
                          data-testid={`row-variance-${item.id}`}
                        >
                          <TableCell>
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{item.productCode}</div>
                            <div className="text-sm text-muted-foreground">{item.productName}</div>
                          </TableCell>
                          <TableCell>
                            <div>{item.quotationNumber}</div>
                            <div className="text-sm text-muted-foreground">{item.quotationDate}</div>
                          </TableCell>
                          <TableCell>
                            {item.jobCardNumber || <span className="text-muted-foreground">—</span>}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.quotedTotal)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(item.actualTotal)}
                          </TableCell>
                          <TableCell className="text-right">
                            <VarianceBadge variance={item.variance} percent={item.variancePercent} />
                          </TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow key={`${item.id}-expanded`}>
                            <TableCell colSpan={7} className="bg-muted/30 p-4">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <h4 className="font-medium text-sm">Raw Material Cost</h4>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Quoted:</span>
                                    <span>{formatCurrency(item.quotedRmCost)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Actual:</span>
                                    <span>{formatCurrency(item.actualRmCost)}</span>
                                  </div>
                                  <div className="flex justify-between font-medium">
                                    <span>Variance:</span>
                                    <span className={item.actualRmCost > item.quotedRmCost ? "text-red-600" : "text-green-600"}>
                                      {formatCurrency(item.actualRmCost - item.quotedRmCost)}
                                    </span>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <h4 className="font-medium text-sm">Manufacturing Cost</h4>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Quoted:</span>
                                    <span>{formatCurrency(item.quotedMfgCost)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Actual:</span>
                                    <span>{formatCurrency(item.actualMfgCost)}</span>
                                  </div>
                                  <div className="flex justify-between font-medium">
                                    <span>Variance:</span>
                                    <span className={item.actualMfgCost > item.quotedMfgCost ? "text-red-600" : "text-green-600"}>
                                      {formatCurrency(item.actualMfgCost - item.quotedMfgCost)}
                                    </span>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <h4 className="font-medium text-sm">Post-Process Cost</h4>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Quoted:</span>
                                    <span>{formatCurrency(item.quotedPostCost)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Actual:</span>
                                    <span>{formatCurrency(item.actualPostCost)}</span>
                                  </div>
                                  <div className="flex justify-between font-medium">
                                    <span>Variance:</span>
                                    <span className={item.actualPostCost > item.quotedPostCost ? "text-red-600" : "text-green-600"}>
                                      {formatCurrency(item.actualPostCost - item.quotedPostCost)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    );
                  })}
                  {(!data?.items || data.items.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No variance records found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
