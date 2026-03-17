import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, Sector,
} from "recharts";
import { Trophy, XCircle, Download, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { WinLossAnalysis } from "@shared/schema";
import { format, parseISO, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

const OUTCOME_COLORS = { WON: "bg-green-100 text-green-700", LOST: "bg-red-100 text-red-700", REGRET: "bg-muted text-muted-foreground" };
const PIE_COLORS = ["#ef4444", "#f97316", "#eab308", "#a855f7", "#6366f1", "#0ea5e9", "#22c55e", "#14b8a6", "#ec4899"];

function formatCr(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return val > 0 ? `₹${val.toLocaleString("en-IN")}` : "—";
}

function priceDiff(ours: string | null, theirs: string | null) {
  if (!ours || !theirs) return null;
  const o = parseFloat(ours), t = parseFloat(theirs);
  if (isNaN(o) || isNaN(t)) return null;
  return o - t;
}

function exportCsv(data: WinLossAnalysis[], enquiries: any[]) {
  const getEnqNo = (id: string) => enquiries.find(e => e.id === id)?.enquiryNumber || id;
  const rows = [
    ["Date", "Enquiry #", "Outcome", "Primary Reason", "Competitor", "Competitor Price", "Our Price", "Price Gap", "Lessons"],
    ...data.map(d => [
      d.reviewedAt ? format(new Date(d.reviewedAt), "dd/MM/yyyy") : "",
      getEnqNo(d.enquiryId),
      d.outcome, d.primaryReason || "", d.competitorName || "",
      d.competitorPrice || "", d.ourFinalPrice || "",
      d.competitorPrice && d.ourFinalPrice ? (parseFloat(d.ourFinalPrice) - parseFloat(d.competitorPrice)).toFixed(2) : "",
      d.lessonsLearned || "",
    ]),
  ];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `win-loss-${format(new Date(), "yyyy-MM-dd")}.csv`; a.click();
}

export default function CrmWinLossPage() {
  const [filterOutcome, setFilterOutcome] = useState("ALL");
  const [filterReason, setFilterReason] = useState("ALL");
  const [filterMonths, setFilterMonths] = useState("6");

  const { data: winLossData = [], isLoading } = useQuery<WinLossAnalysis[]>({
    queryKey: ["/api/win-loss-analysis"],
    queryFn: async () => {
      const res = await fetch("/api/win-loss-analysis");
      return res.json();
    },
  });

  const { data: enquiries = [] } = useQuery<any[]>({ queryKey: ["/api/enquiries"] });
  const { data: parties = [] } = useQuery<any[]>({ queryKey: ["/api/parties"] });

  function getEnqNo(id: string) { return enquiries.find(e => e.id === id)?.enquiryNumber || "—"; }
  function getCustomer(customerId: string | null) {
    if (!customerId) return "—";
    return parties.find((p: any) => p.id === customerId)?.partyName || "—";
  }

  const cutoffDate = subMonths(new Date(), parseInt(filterMonths));
  const filtered = winLossData.filter(d => {
    if (filterOutcome !== "ALL" && d.outcome !== filterOutcome) return false;
    if (filterReason !== "ALL" && d.primaryReason !== filterReason) return false;
    const date = d.reviewedAt ? new Date(d.reviewedAt) : null;
    if (date && date < cutoffDate) return false;
    return true;
  });

  const won = filtered.filter(d => d.outcome === "WON");
  const lost = filtered.filter(d => d.outcome === "LOST");
  const total = won.length + lost.length;
  const winRate = total > 0 ? Math.round((won.length / total) * 100) : 0;

  const wonValue = won.reduce((s, d) => s + parseFloat(d.ourFinalPrice || "0"), 0);
  const avgPriceGapWhenLost = lost.length > 0
    ? lost.reduce((s, d) => {
        const gap = priceDiff(d.ourFinalPrice, d.competitorPrice);
        return s + (gap || 0);
      }, 0) / lost.length
    : 0;

  const topCompetitor = lost.reduce((acc: Record<string, number>, d) => {
    if (d.competitorName) acc[d.competitorName] = (acc[d.competitorName] || 0) + 1;
    return acc;
  }, {});
  const topCompetitorName = Object.entries(topCompetitor).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

  // Monthly chart data
  const months = Array.from({ length: parseInt(filterMonths) }, (_, i) => {
    const d = subMonths(new Date(), parseInt(filterMonths) - 1 - i);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const monthWon = winLossData.filter(r => {
      const date = r.reviewedAt ? new Date(r.reviewedAt) : null;
      return date && r.outcome === "WON" && isWithinInterval(date, { start, end });
    }).length;
    const monthLost = winLossData.filter(r => {
      const date = r.reviewedAt ? new Date(r.reviewedAt) : null;
      return date && r.outcome === "LOST" && isWithinInterval(date, { start, end });
    }).length;
    return { month: format(d, "MMM"), won: monthWon, lost: monthLost };
  });

  // Loss reason breakdown for donut
  const lossReasons = lost.reduce((acc: Record<string, number>, d) => {
    if (d.primaryReason) acc[d.primaryReason] = (acc[d.primaryReason] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(lossReasons)
    .map(([name, value]) => ({ name: name.replace(/_/g, " "), value }))
    .sort((a, b) => b.value - a.value);

  // All unique reasons for filter
  const allReasons = [...new Set(winLossData.map(d => d.primaryReason).filter(Boolean))];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Win/Loss Analysis</h1>
          <p className="text-muted-foreground text-sm">Understand why deals are won and lost</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => exportCsv(filtered, enquiries)} data-testid="button-export-csv">
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Select value={filterMonths} onValueChange={setFilterMonths}>
          <SelectTrigger className="w-[150px]" data-testid="select-filter-months">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">Last 3 months</SelectItem>
            <SelectItem value="6">Last 6 months</SelectItem>
            <SelectItem value="12">Last 12 months</SelectItem>
            <SelectItem value="24">Last 24 months</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterOutcome} onValueChange={setFilterOutcome}>
          <SelectTrigger className="w-[140px]" data-testid="select-filter-outcome">
            <SelectValue placeholder="All Outcomes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Outcomes</SelectItem>
            <SelectItem value="WON">Won</SelectItem>
            <SelectItem value="LOST">Lost</SelectItem>
            <SelectItem value="REGRET">Regret</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterReason} onValueChange={setFilterReason}>
          <SelectTrigger className="w-[200px]" data-testid="select-filter-reason">
            <SelectValue placeholder="All Reasons" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Reasons</SelectItem>
            {allReasons.map(r => <SelectItem key={r!} value={r!}>{r!.replace(/_/g, " ")}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="kpi-won-deals">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-green-600 text-xs mb-1">
              <Trophy className="h-3.5 w-3.5" /> Won Deals
            </div>
            <div className="text-2xl font-bold text-green-600">{won.length}</div>
            <div className="text-xs text-muted-foreground mt-1">{formatCr(wonValue)}</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-lost-deals">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-red-600 text-xs mb-1">
              <XCircle className="h-3.5 w-3.5" /> Lost Deals
            </div>
            <div className="text-2xl font-bold text-red-600">{lost.length}</div>
            <div className="text-xs text-muted-foreground mt-1">in period</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-win-rate">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              {winRate >= 50 ? <TrendingUp className="h-3.5 w-3.5 text-green-500" /> : <TrendingDown className="h-3.5 w-3.5 text-red-500" />}
              Win Rate
            </div>
            <div className={`text-2xl font-bold ${winRate >= 50 ? "text-green-600" : winRate >= 30 ? "text-amber-600" : "text-red-600"}`}>
              {winRate}%
            </div>
            <div className="text-xs text-muted-foreground mt-1">{total} decided deals</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-top-competitor">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <AlertCircle className="h-3.5 w-3.5" /> Top Competitor
            </div>
            <div className="text-base font-bold truncate">{topCompetitorName}</div>
            {avgPriceGapWhenLost !== 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                Avg gap when lost: {formatCr(Math.abs(avgPriceGapWhenLost))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Won vs Lost</CardTitle>
            <CardDescription>Closed deals by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={months}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="won" fill="#22c55e" name="Won" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" fill="#ef4444" name="Lost" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Loss Reasons</CardTitle>
            <CardDescription>{lost.length} losses analysed</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    dataKey="value"
                    labelLine={false}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                  <Legend
                    layout="vertical"
                    align="right"
                    verticalAlign="middle"
                    wrapperStyle={{ fontSize: 10 }}
                    formatter={v => v.slice(0, 20)}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
                No loss data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">All Records ({filtered.length})</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground text-xs">
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Enquiry #</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Outcome</th>
                <th className="text-left px-4 py-3">Reason</th>
                <th className="text-left px-4 py-3">Competitor</th>
                <th className="text-right px-4 py-3">Their Price</th>
                <th className="text-right px-4 py-3">Our Price</th>
                <th className="text-right px-4 py-3">Gap</th>
                <th className="text-left px-4 py-3">Lessons</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => {
                const gap = priceDiff(d.ourFinalPrice, d.competitorPrice);
                const enqNo = getEnqNo(d.enquiryId);
                return (
                  <tr key={d.id} className="border-b last:border-0" data-testid={`wl-row-${d.id}`}>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {d.reviewedAt ? format(new Date(d.reviewedAt), "dd MMM yyyy") : "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{enqNo}</td>
                    <td className="px-4 py-3 text-xs">{getCustomer(d.customerId)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={`text-xs ${OUTCOME_COLORS[d.outcome as keyof typeof OUTCOME_COLORS] || ""}`}>
                        {d.outcome === "WON" ? <Trophy className="h-3 w-3 mr-1" /> : d.outcome === "LOST" ? <XCircle className="h-3 w-3 mr-1" /> : null}
                        {d.outcome}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs">{d.primaryReason?.replace(/_/g, " ") || "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{d.competitorName || "—"}</td>
                    <td className="px-4 py-3 text-right text-xs">{d.competitorPrice ? `₹${parseFloat(d.competitorPrice).toLocaleString("en-IN")}` : "—"}</td>
                    <td className="px-4 py-3 text-right text-xs">{d.ourFinalPrice ? `₹${parseFloat(d.ourFinalPrice).toLocaleString("en-IN")}` : "—"}</td>
                    <td className="px-4 py-3 text-right text-xs">
                      {gap !== null ? (
                        <span className={gap > 0 ? "text-red-600" : "text-green-600"}>
                          {gap > 0 ? "+" : ""}{formatCr(Math.abs(gap))}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-[200px] truncate">
                      {d.lessonsLearned || "—"}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-muted-foreground">
                    {isLoading ? "Loading..." : "No win/loss data yet. Close deals to see analysis here."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
