import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { TrendingUp, Target, DollarSign, CheckCircle2, Plus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SalesTarget } from "@shared/schema";
import {
  format, startOfQuarter, endOfQuarter, startOfYear, endOfYear,
  addMonths, eachMonthOfInterval, isWithinInterval, subMonths,
} from "date-fns";

const WIN_PROB: Record<string, number> = {
  NEW: 10, UNDER_REVIEW: 20, TECHNICAL_REVIEW: 20,
  QUOTED: 40, NEGOTIATION: 65, WON: 100, LOST: 0, REGRET: 0,
};

function formatCr(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return val > 0 ? `₹${val.toLocaleString("en-IN")}` : "₹0";
}

type Period = "THIS_QUARTER" | "NEXT_QUARTER" | "THIS_YEAR" | "LAST_6";

function getPeriodRange(period: Period): { start: Date; end: Date } {
  const now = new Date();
  switch (period) {
    case "THIS_QUARTER": return { start: startOfQuarter(now), end: endOfQuarter(now) };
    case "NEXT_QUARTER": return { start: startOfQuarter(addMonths(now, 3)), end: endOfQuarter(addMonths(now, 3)) };
    case "THIS_YEAR": return { start: startOfYear(now), end: endOfYear(now) };
    case "LAST_6": return { start: subMonths(now, 5), end: now };
    default: return { start: startOfQuarter(now), end: endOfQuarter(now) };
  }
}

export default function CrmForecastPage() {
  const { toast } = useToast();
  const [period, setPeriod] = useState<Period>("THIS_QUARTER");
  const [targetSheet, setTargetSheet] = useState<{ userId: string; userName: string } | null>(null);
  const [targetForm, setTargetForm] = useState({ targetValue: "", targetEnquiries: "", targetConversions: "", period: "" });

  const { data: enquiries = [] } = useQuery<any[]>({ queryKey: ["/api/enquiries"] });
  const { data: analytics } = useQuery<any>({ queryKey: ["/api/crm/analytics"] });
  const { data: salesTargets = [] } = useQuery<SalesTarget[]>({
    queryKey: ["/api/sales-targets"],
    queryFn: async () => {
      const res = await fetch("/api/sales-targets");
      return res.json();
    },
  });

  const createTargetMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/sales-targets", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales-targets"] });
      setTargetSheet(null);
      toast({ title: "Target saved" });
    },
  });

  const { start, end } = getPeriodRange(period);
  const months = eachMonthOfInterval({ start, end });

  const periodEnquiries = enquiries.filter(e => {
    const created = e.createdAt ? new Date(e.createdAt) : null;
    return created && isWithinInterval(created, { start, end });
  });

  const activePipeline = enquiries
    .filter(e => ["NEW", "UNDER_REVIEW", "TECHNICAL_REVIEW", "QUOTED", "NEGOTIATION"].includes(e.status || ""))
    .reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);

  const weightedForecast = enquiries
    .filter(e => ["NEW", "UNDER_REVIEW", "TECHNICAL_REVIEW", "QUOTED", "NEGOTIATION"].includes(e.status || ""))
    .reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0") * (WIN_PROB[e.status] || 0) / 100, 0);

  const bestCase = enquiries
    .filter(e => ["QUOTED", "NEGOTIATION"].includes(e.status || ""))
    .reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);

  const wonInPeriod = enquiries
    .filter(e => {
      if (e.status !== "WON") return false;
      const d = e.updatedAt ? new Date(e.updatedAt) : null;
      return d && isWithinInterval(d, { start, end });
    })
    .reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);

  // Monthly chart data
  const monthlyData = months.map(m => {
    const mStart = new Date(m.getFullYear(), m.getMonth(), 1);
    const mEnd = new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59, 59);
    const wonEnqs = enquiries.filter(e => {
      if (e.status !== "WON") return false;
      const d = e.updatedAt ? new Date(e.updatedAt) : null;
      return d && isWithinInterval(d, { start: mStart, end: mEnd });
    });
    const openEnqs = enquiries.filter(e =>
      ["NEW", "UNDER_REVIEW", "TECHNICAL_REVIEW", "QUOTED", "NEGOTIATION"].includes(e.status || "")
    );

    const wonVal = wonEnqs.reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);
    const openWeighted = openEnqs.reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0") * (WIN_PROB[e.status] || 0) / 100, 0);

    // Find target for this month
    const monthKey = format(m, "yyyy-MM");
    const monthTarget = salesTargets.find(t => t.period === monthKey || t.period.startsWith(format(m, "yyyy-Q")));
    const targetVal = monthTarget ? parseFloat(monthTarget.targetValue || "0") / (period === "THIS_YEAR" ? 12 : 3) : 0;

    return {
      month: format(m, "MMM"),
      won: Math.round(wonVal / 100000),
      weighted: Math.round(openWeighted / 100000),
      target: targetVal > 0 ? Math.round(targetVal / 100000) : null,
    };
  });

  // Salesperson table
  const assignees = [...new Set(enquiries.map((e: any) => e.assignedTo).filter(Boolean))];
  const salesTable = assignees.map(salesperson => {
    const myEnqs = enquiries.filter((e: any) => e.assignedTo === salesperson);
    const myWon = myEnqs.filter((e: any) => e.status === "WON");
    const myLost = myEnqs.filter((e: any) => ["LOST", "REGRET"].includes(e.status || ""));
    const myOpen = myEnqs.filter((e: any) => ["NEW", "UNDER_REVIEW", "TECHNICAL_REVIEW", "QUOTED", "NEGOTIATION"].includes(e.status || ""));
    const wonVal = myWon.reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);
    const openVal = myOpen.reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0);
    const winRate = myWon.length + myLost.length > 0
      ? Math.round((myWon.length / (myWon.length + myLost.length)) * 100)
      : 0;

    const periodLabel = format(start, "yyyy-MM");
    const myTarget = salesTargets.find(t => t.userName === salesperson && t.period === periodLabel);
    const targetVal = myTarget ? parseFloat(myTarget.targetValue || "0") : 0;
    const pctTarget = targetVal > 0 ? Math.round((wonVal / targetVal) * 100) : null;

    return { salesperson, myEnqs, myWon, wonVal, openVal, winRate, targetVal, pctTarget };
  });

  function openTargetSheet(salesperson: string) {
    setTargetSheet({ userId: salesperson, userName: salesperson });
    setTargetForm({
      targetValue: "",
      targetEnquiries: "",
      targetConversions: "",
      period: format(start, "yyyy-MM"),
    });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary" /> Sales Forecast
          </h1>
          <p className="text-muted-foreground text-sm">Pipeline forecasting and sales performance</p>
        </div>
        <Select value={period} onValueChange={v => setPeriod(v as Period)}>
          <SelectTrigger className="w-[180px]" data-testid="select-period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="THIS_QUARTER">This Quarter</SelectItem>
            <SelectItem value="NEXT_QUARTER">Next Quarter</SelectItem>
            <SelectItem value="THIS_YEAR">This Year</SelectItem>
            <SelectItem value="LAST_6">Last 6 Months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Forecast Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="kpi-active-pipeline">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Target className="h-3.5 w-3.5" /> Active Pipeline
            </div>
            <div className="text-xl font-bold">{formatCr(activePipeline)}</div>
            <div className="text-xs text-muted-foreground mt-1">All open enquiries</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-weighted-forecast">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <TrendingUp className="h-3.5 w-3.5 text-blue-500" /> Weighted Forecast
            </div>
            <div className="text-xl font-bold text-blue-600">{formatCr(weightedForecast)}</div>
            <div className="text-xs text-muted-foreground mt-1">Stage × probability</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-best-case">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <DollarSign className="h-3.5 w-3.5 text-violet-500" /> Best Case
            </div>
            <div className="text-xl font-bold text-violet-600">{formatCr(bestCase)}</div>
            <div className="text-xs text-muted-foreground mt-1">Quoted + Negotiation</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-won-to-date">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-green-600 text-xs mb-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Won to Date
            </div>
            <div className="text-xl font-bold text-green-600">{formatCr(wonInPeriod)}</div>
            <div className="text-xs text-muted-foreground mt-1">In selected period</div>
          </CardContent>
        </Card>
      </div>

      {/* Forecast Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Forecast vs Actual</CardTitle>
          <CardDescription>Won (actual) vs Weighted Open pipeline by month · Values in Lakhs (₹)</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}L`} />
              <Tooltip formatter={(v: any, n) => [`₹${v}L`, n]} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="won" fill="#22c55e" name="Won (Actual)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="weighted" fill="#3b82f6" name="Weighted Open" radius={[4, 4, 0, 0]} opacity={0.7} />
              {monthlyData.some(d => d.target) && (
                <Line dataKey="target" stroke="#f59e0b" name="Monthly Target" strokeWidth={2} strokeDasharray="6 3" dot={false} />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Salesperson Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Salesperson Performance</CardTitle>
          <CardDescription>All time performance by deal owner</CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground text-xs">
                <th className="text-left px-4 py-3">Salesperson</th>
                <th className="text-right px-4 py-3">Target</th>
                <th className="text-right px-4 py-3">Won Value</th>
                <th className="text-left px-4 py-3 min-w-[140px]">% of Target</th>
                <th className="text-right px-4 py-3">Open Pipeline</th>
                <th className="text-right px-4 py-3">Win Rate</th>
                <th className="text-right px-4 py-3">Enquiries</th>
                <th className="text-right px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {salesTable.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-muted-foreground">
                    No enquiries with assigned salespersons yet
                  </td>
                </tr>
              ) : salesTable.map(row => {
                const pct = row.pctTarget;
                const barColor = pct === null ? "bg-muted" : pct >= 100 ? "bg-green-500" : pct >= 70 ? "bg-amber-500" : "bg-red-500";
                const textColor = pct === null ? "text-muted-foreground" : pct >= 100 ? "text-green-700" : pct >= 70 ? "text-amber-700" : "text-red-700";

                return (
                  <tr key={row.salesperson} className="border-b last:border-0" data-testid={`forecast-row-${row.salesperson}`}>
                    <td className="px-4 py-3 font-medium">{row.salesperson}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {row.targetVal > 0 ? formatCr(row.targetVal) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-green-700">{formatCr(row.wonVal)}</td>
                    <td className="px-4 py-3">
                      {pct !== null ? (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden min-w-[80px]">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                          <span className={`text-xs font-medium ${textColor}`}>{pct}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">No target set</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-blue-600">{formatCr(row.openVal)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-medium ${row.winRate >= 50 ? "text-green-600" : row.winRate >= 30 ? "text-amber-600" : "text-red-600"}`}>
                        {row.winRate}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">{row.myEnqs.length}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() => openTargetSheet(row.salesperson)}
                        data-testid={`button-set-target-${row.salesperson}`}
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" /> Set Target
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Set Target Sheet */}
      <Sheet open={!!targetSheet} onOpenChange={open => { if (!open) setTargetSheet(null); }}>
        <SheetContent side="right" className="w-[400px]">
          {targetSheet && (
            <>
              <SheetHeader>
                <SheetTitle>Set Target — {targetSheet.userName}</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-4">
                <div>
                  <Label>Period (YYYY-MM or YYYY-QN)</Label>
                  <Input
                    className="mt-1"
                    placeholder="e.g. 2026-03 or 2026-Q1"
                    value={targetForm.period}
                    onChange={e => setTargetForm(f => ({ ...f, period: e.target.value }))}
                    data-testid="input-target-period"
                  />
                </div>
                <div>
                  <Label>Target Revenue (₹)</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    placeholder="5000000"
                    value={targetForm.targetValue}
                    onChange={e => setTargetForm(f => ({ ...f, targetValue: e.target.value }))}
                    data-testid="input-target-value"
                  />
                </div>
                <div>
                  <Label>Target Enquiries</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    value={targetForm.targetEnquiries}
                    onChange={e => setTargetForm(f => ({ ...f, targetEnquiries: e.target.value }))}
                    data-testid="input-target-enquiries"
                  />
                </div>
                <div>
                  <Label>Target Conversions</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    value={targetForm.targetConversions}
                    onChange={e => setTargetForm(f => ({ ...f, targetConversions: e.target.value }))}
                    data-testid="input-target-conversions"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={() => createTargetMutation.mutate({
                    userId: targetSheet.userId,
                    userName: targetSheet.userName,
                    period: targetForm.period,
                    periodType: targetForm.period.includes("Q") ? "QUARTERLY" : "MONTHLY",
                    targetValue: targetForm.targetValue || null,
                    targetEnquiries: targetForm.targetEnquiries ? parseInt(targetForm.targetEnquiries) : null,
                    targetConversions: targetForm.targetConversions ? parseInt(targetForm.targetConversions) : null,
                  })}
                  disabled={!targetForm.period || createTargetMutation.isPending}
                  data-testid="button-save-target"
                >
                  {createTargetMutation.isPending ? "Saving..." : "Save Target"}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
