import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  LayoutDashboard, Users, Factory, Wrench, BarChart3, Warehouse, ShieldCheck,
  Package, Target, TrendingUp, Activity, Clock, AlertCircle, CheckCircle2,
  Banknote, Phone, Mail, StickyNote, Bell, Layers, ChevronRight,
  ArrowUpRight, ArrowDownRight, Plus, Download, Filter, Info,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ComposedChart, Bar, Line, Legend,
} from "recharts";

// ─── Chart colour tokens (CSS vars don't work inside SVG) ────────────────────
const C = {
  indigo: "#6366f1",
  cyan: "#06b6d4",
  green: "#16a34a",
  muted: "#cbd5e1",   // slate-300 — budget bars
  border: "#e2e8f0",  // slate-200 — chart grid
};

// ─── Shared style constants ──────────────────────────────────────────────────
const CARD_CLS = "rounded-2xl border-0 shadow-[0_1px_3px_rgba(0,0,0,0.05),_0_4px_20px_rgba(0,0,0,0.06)]";

// ─── Dummy Data ──────────────────────────────────────────────────────────────
const forecastData = [
  { month: "Sep", pipeline: 42, won: 18 },
  { month: "Oct", pipeline: 58, won: 24 },
  { month: "Nov", pipeline: 51, won: 31 },
  { month: "Dec", pipeline: 67, won: 28 },
  { month: "Jan", pipeline: 74, won: 38 },
  { month: "Feb", pipeline: 88, won: 44 },
];

const budgetData = [
  { month: "Apr", budget: 320, actual: 298 },
  { month: "May", budget: 340, actual: 355 },
  { month: "Jun", budget: 360, actual: 341 },
  { month: "Jul", budget: 380, actual: 392 },
  { month: "Aug", budget: 400, actual: 378 },
  { month: "Sep", budget: 420, actual: 445 },
  { month: "Oct", budget: 440, actual: 421 },
  { month: "Nov", budget: 460, actual: 489 },
  { month: "Dec", budget: 480, actual: 462 },
  { month: "Jan", budget: 500, actual: 511 },
  { month: "Feb", budget: 520, actual: 538 },
  { month: "Mar", budget: 540, actual: null },
];

// Kanban: colour only via border-t-4. All column bodies are the same neutral.
const pipelineStages = [
  {
    label: "Lead", count: 5, value: "₹2.1 Cr", borderColor: "border-t-slate-400",
    deals: [
      { co: "Bajaj Auto", ini: "BA", enq: "ENQ-2026-0151", val: "₹0.9 Cr", prob: 15, age: 3, ageCls: "bg-emerald-50 text-emerald-700" },
      { co: "Maruti Suzuki", ini: "MS", enq: "ENQ-2026-0148", val: "₹1.2 Cr", prob: 20, age: 7, ageCls: "bg-emerald-50 text-emerald-700" },
    ],
  },
  {
    label: "Qualified", count: 4, value: "₹3.8 Cr", borderColor: "border-t-blue-500",
    deals: [
      { co: "TVS Motor", ini: "TV", enq: "ENQ-2026-0145", val: "₹2.1 Cr", prob: 35, age: 12, ageCls: "bg-emerald-50 text-emerald-700" },
      { co: "Hero MotoCorp", ini: "HM", enq: "ENQ-2026-0143", val: "₹1.7 Cr", prob: 40, age: 18, ageCls: "bg-amber-50 text-amber-700" },
    ],
  },
  {
    label: "Costing", count: 3, value: "₹5.2 Cr", borderColor: "border-t-violet-500",
    deals: [
      { co: "Eicher Trucks", ini: "ET", enq: "ENQ-2026-0141", val: "₹3.1 Cr", prob: 50, age: 22, ageCls: "bg-amber-50 text-amber-700" },
    ],
  },
  {
    label: "Quoted", count: 4, value: "₹6.9 Cr", borderColor: "border-t-amber-500",
    deals: [
      { co: "Mercedes-Benz", ini: "MB", enq: "ENQ-2026-0138", val: "₹2.9 Cr", prob: 55, age: 28, ageCls: "bg-amber-50 text-amber-700" },
      { co: "Volvo India", ini: "VI", enq: "ENQ-2026-0135", val: "₹4.0 Cr", prob: 60, age: 35, ageCls: "bg-red-50 text-red-600" },
    ],
  },
  {
    label: "Negotiation", count: 3, value: "₹12.5 Cr", borderColor: "border-t-orange-500",
    deals: [
      { co: "Tata Motors", ini: "TM", enq: "ENQ-2026-0142", val: "₹4.2 Cr", prob: 65, age: 8, ageCls: "bg-emerald-50 text-emerald-700" },
      { co: "Mahindra Tractors", ini: "MT", enq: "ENQ-2026-0139", val: "₹1.8 Cr", prob: 65, age: 19, ageCls: "bg-amber-50 text-amber-700" },
    ],
  },
  {
    label: "Won", count: 6, value: "₹8.9 Cr", borderColor: "border-t-emerald-500",
    deals: [
      { co: "Ashok Leyland", ini: "AL", enq: "ENQ-2026-0127", val: "₹1.1 Cr", prob: 100, age: 2, ageCls: "bg-emerald-50 text-emerald-700" },
    ],
  },
];

// WIP — IN PROGRESS / QUEUED: neutral. PENDING QC: amber. COMPLETE: green.
const wipQueue = [
  { wo: "WO-2026-0421", part: "Crankshaft Flange", mat: "EN24T", heat: "HN-2026-089", qty: "120", op: "Suresh K.", stage: "Forging", pct: 45, status: "IN PROGRESS", sc: "bg-slate-100 text-slate-600" },
  { wo: "WO-2026-0419", part: "Axle Stub End", mat: "20MnCr5", heat: "HN-2026-088", qty: "60", op: "Ravi M.", stage: "Pre-Heat", pct: 80, status: "PENDING QC", sc: "bg-amber-50 text-amber-700" },
  { wo: "WO-2026-0415", part: "Differential Gear", mat: "42CrMo4", heat: "HN-2026-085", qty: "200", op: "Anand P.", stage: "Complete", pct: 100, status: "COMPLETE", sc: "bg-emerald-50 text-emerald-700" },
  { wo: "WO-2026-0411", part: "Steering Knuckle", mat: "EN8", heat: "HN-2026-082", qty: "45", op: "Manoj T.", stage: "Heating", pct: 20, status: "IN PROGRESS", sc: "bg-slate-100 text-slate-600" },
  { wo: "WO-2026-0408", part: "Drive Shaft", mat: "16MnCr5", heat: "HN-2026-079", qty: "80", op: "Suresh K.", stage: "Queued", pct: 0, status: "QUEUED", sc: "bg-slate-100 text-slate-600" },
];

const equipment = [
  { id: "HMR-001", name: "Hydraulic Press #1", type: "Press", dept: "Forging", health: 87, status: "OPERATIONAL", sc: "bg-emerald-50 text-emerald-700", lastPM: "14 Feb 2026", nextPM: "14 Mar 2026", daysLeft: 11 },
  { id: "FRN-003", name: "Pit Furnace #3", type: "Furnace", dept: "Heat Treat", health: 62, status: "DUE PM", sc: "bg-amber-50 text-amber-700", lastPM: "10 Jan 2026", nextPM: "10 Feb 2026", daysLeft: -21 },
  { id: "SHB-002", name: "Shot Blast Cabinet", type: "Blasting", dept: "Shot Blast", health: 41, status: "BREAKDOWN", sc: "bg-red-50 text-red-600", lastPM: "5 Dec 2025", nextPM: "Overdue", daysLeft: -87 },
  { id: "CMP-001", name: "Air Compressor", type: "Utility", dept: "Plant", health: 93, status: "OPERATIONAL", sc: "bg-emerald-50 text-emerald-700", lastPM: "20 Feb 2026", nextPM: "20 Apr 2026", daysLeft: 48 },
  { id: "CRN-002", name: "EOT Crane 5T", type: "Crane", dept: "Forging", health: 78, status: "OPERATIONAL", sc: "bg-emerald-50 text-emerald-700", lastPM: "1 Feb 2026", nextPM: "1 Apr 2026", daysLeft: 29 },
  { id: "GRN-001", name: "Surface Grinder", type: "Machine", dept: "Machine Shop", health: 55, status: "DUE CALIB.", sc: "bg-amber-50 text-amber-700", lastPM: "15 Jan 2026", nextPM: "15 Mar 2026", daysLeft: 12 },
];

const arAging = [
  { customer: "Tata Motors Ltd", d30: "₹2.1 Cr", d60: "₹0.8 Cr", d90: "—", d90p: "—" },
  { customer: "Mahindra & Mahindra", d30: "₹1.4 Cr", d60: "₹1.2 Cr", d90: "₹0.3 Cr", d90p: "—" },
  { customer: "Ashok Leyland", d30: "₹0.9 Cr", d60: "—", d90: "—", d90p: "₹1.1 Cr" },
  { customer: "BHEL Engineering", d30: "₹1.8 Cr", d60: "₹0.6 Cr", d90: "₹0.4 Cr", d90p: "₹0.2 Cr" },
  { customer: "Eicher Trucks", d30: "₹1.2 Cr", d60: "₹0.8 Cr", d90: "—", d90p: "—" },
];

// Type badges: neutral. Status badges: semantic.
const recentTx = [
  { date: "03 Mar", type: "RECEIPT", ref: "RCP-2026-0841", party: "Tata Motors Ltd", amount: "₹48.2 L", status: "CLEARED", statusSc: "bg-emerald-50 text-emerald-700" },
  { date: "03 Mar", type: "INVOICE", ref: "INV-2026-1204", party: "Mahindra & Mahindra", amount: "₹31.5 L", status: "POSTED", statusSc: "bg-slate-100 text-slate-600" },
  { date: "02 Mar", type: "PAYMENT", ref: "PAY-2026-0392", party: "Steel Authority of India", amount: "₹22.8 L", status: "CLEARED", statusSc: "bg-emerald-50 text-emerald-700" },
  { date: "02 Mar", type: "JOURNAL", ref: "JV-2026-0218", party: "Depreciation — Mar", amount: "₹8.4 L", status: "POSTED", statusSc: "bg-slate-100 text-slate-600" },
  { date: "01 Mar", type: "CREDIT NOTE", ref: "CN-2026-0041", party: "Ashok Leyland", amount: "₹4.1 L", status: "APPLIED", statusSc: "bg-slate-100 text-slate-600" },
];

// ─── Shared Components ────────────────────────────────────────────────────────

function StatusPill({ label, cls }: { label: string; cls: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      {label}
    </span>
  );
}

// KPI Card — Moverta / PayU / Flowly pattern:
// small icon square + label at top, then large value below
function KpiCard({ label, value, sub, icon: Icon, iconBg, iconColor, trend, trendUp }: {
  label: string; value: string; sub: string; icon: any;
  iconBg: string; iconColor: string; trend: string; trendUp: boolean;
}) {
  return (
    <Card className={CARD_CLS}>
      <CardContent className="p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className={`h-4 w-4 ${iconColor}`} />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500 leading-tight">{label}</span>
        </div>
        <div className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 font-heading">{value}</div>
        <div className="text-xs text-slate-500 mt-1.5">{sub}</div>
        <div className={`flex items-center gap-1 text-xs font-medium mt-3 ${trendUp ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}>
          {trendUp ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {trend}
        </div>
      </CardContent>
    </Card>
  );
}

function HealthBar({ pct }: { pct: number }) {
  const bar = pct >= 80 ? "bg-emerald-500" : pct >= 55 ? "bg-amber-500" : "bg-red-500";
  const text = pct >= 80 ? "text-emerald-600 dark:text-emerald-400" : pct >= 55 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`text-xs font-bold tabular-nums w-9 text-right flex-shrink-0 ${text}`}>{pct}%</span>
    </div>
  );
}

function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-7 flex-wrap">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
      </div>
      {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
    </div>
  );
}

// ─── Tab: CRM Dashboard ───────────────────────────────────────────────────────

function CRMDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="CRM Dashboard" subtitle="Q1 FY2026 · 24 active deals across ₹18.4 Cr pipeline">
        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1.5" />Export</Button>
        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white border-0"><Plus className="h-4 w-4 mr-1.5" />New Enquiry</Button>
      </PageHeader>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard label="Active Pipeline" value="₹18.4 Cr" sub="Weighted: ₹7.2 Cr" icon={Target} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="+12% vs last qtr" trendUp={true} />
        <KpiCard label="Won This Month" value="₹3.1 Cr" sub="6 deals closed" icon={TrendingUp} iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400" trend="+8% vs last month" trendUp={true} />
        <KpiCard label="Win Rate (90d)" value="64%" sub="30-day avg: 58%" icon={Activity} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="↑ improving steadily" trendUp={true} />
        <KpiCard label="Avg Deal Cycle" value="23d" sub="Days to close" icon={Clock} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="−4d vs 6-month avg" trendUp={true} />
        <KpiCard label="Overdue Actions" value="5" sub="Require attention" icon={AlertCircle} iconBg="bg-red-50 dark:bg-red-950/40" iconColor="text-red-500 dark:text-red-400" trend="3 marked critical" trendUp={false} />
      </div>

      {/* Main Body */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Forecast Chart */}
        <Card className={`xl:col-span-2 ${CARD_CLS}`}>
          <CardHeader className="pb-2 pt-6 px-6">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">Forecast vs Actuals</CardTitle>
            <CardDescription className="text-xs text-slate-400">Weighted pipeline vs won revenue · ₹ Lakhs</CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={forecastData} margin={{ right: 4 }}>
                <defs>
                  <linearGradient id="gIndigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.indigo} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={C.indigo} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.cyan} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={C.border} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}L`} />
                <Tooltip
                  formatter={(v: any, n: string) => [`₹${v}L`, n]}
                  contentStyle={{ fontSize: 12, borderRadius: 12, border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.12)" }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
                <Area dataKey="pipeline" name="Weighted Pipeline" type="monotone" stroke={C.indigo} strokeWidth={2.5} fill="url(#gIndigo)" dot={false} />
                <Area dataKey="won" name="Won (Actual)" type="monotone" stroke={C.cyan} strokeWidth={2.5} fill="url(#gCyan)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Win Rate */}
          <Card className={CARD_CLS}>
            <CardContent className="p-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400 mb-3">Win Rate</div>
              <div className="text-5xl font-bold text-indigo-600 dark:text-indigo-400 font-heading tabular-nums">64%</div>
              <Progress value={64} className="h-1.5 mt-3" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-5 text-xs">
                {[["Won", "31"], ["Lost", "18"], ["In Progress", "24"], ["Avg Cycle", "23d"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-400">{k}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{v}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity — neutral icons, clean list */}
          <Card className={`flex-1 ${CARD_CLS}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">Recent Activity</div>
                <button className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline">View all</button>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Phone, text: "Follow-up call — Tata Motors procurement", time: "2h ago" },
                  { icon: Mail, text: "Sent revised pricing to Mahindra", time: "4h ago" },
                  { icon: StickyNote, text: "BHEL costing worksheet updated", time: "1d ago" },
                ].map((a, i) => {
                  const Icon = a.icon;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 bg-slate-100 dark:bg-slate-800">
                        <Icon className="h-3.5 w-3.5 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-snug">{a.text}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{a.time}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Hot Leads */}
      <div>
        <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-3">Hot Leads</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { ini: "RL", co: "Reliance Industries", ind: "Oil & Gas", val: "₹12 Cr/yr", score: 91 },
            { ini: "OL", co: "ONGC Ltd", ind: "Oil & Gas", val: "₹8.5 Cr/yr", score: 84 },
            { ini: "IT", co: "IOCL Terminals", ind: "Power & Energy", val: "₹5.2 Cr/yr", score: 76 },
          ].map(l => (
            <Card key={l.co} className={CARD_CLS}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center flex-shrink-0 text-sm">{l.ini}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{l.co}</div>
                    <div className="text-xs text-slate-400">{l.ind}</div>
                    <div className="text-xs text-slate-400">{l.val}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 font-heading tabular-nums">{l.score}</div>
                    <div className="text-[11px] text-slate-400">/ 100</div>
                  </div>
                </div>
                <Progress value={l.score} className="h-1.5" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Sales Pipeline ──────────────────────────────────────────────────────

function SalesPipeline() {
  return (
    <div className="space-y-6">
      <PageHeader title="Sales Pipeline" subtitle="₹18.4 Cr total · 24 deals · Updated 2 min ago">
        <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-1.5" />Filter</Button>
        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white border-0"><Plus className="h-4 w-4 mr-1.5" />New Enquiry</Button>
      </PageHeader>

      {/* Stage summary pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {pipelineStages.map(s => (
          <div key={s.label} className="flex items-center gap-1.5 bg-white dark:bg-card rounded-full px-3 py-1.5 text-xs shadow-sm border border-slate-100 dark:border-border">
            <div className={`w-2 h-2 rounded-full ${s.borderColor.replace("border-t-", "bg-")}`} />
            <span className="text-slate-500">{s.label}</span>
            <span className="font-bold text-slate-700 dark:text-slate-200">{s.count}</span>
          </div>
        ))}
      </div>

      {/* Kanban — neutral column bg, differentiated only by top border strip */}
      <div className="flex gap-3 overflow-x-auto pb-3">
        {pipelineStages.map(stage => (
          <div
            key={stage.label}
            className={`flex-shrink-0 w-64 rounded-2xl border-t-4 flex flex-col ${stage.borderColor} bg-slate-100/70 dark:bg-slate-800/60`}
          >
            {/* Column header */}
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-slate-700 dark:text-slate-200">{stage.label}</span>
                <span className="text-[11px] font-bold bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full px-2 py-0.5 shadow-sm">{stage.count}</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5">{stage.value}</div>
            </div>

            {/* Deal cards */}
            <div className="flex-1 px-2 pb-3 space-y-2 min-h-[120px]">
              {stage.deals.map(d => (
                <div key={d.enq} className="bg-white dark:bg-slate-700 rounded-xl p-4 space-y-3 shadow-sm cursor-pointer hover-elevate">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center flex-shrink-0">{d.ini}</div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-slate-800 dark:text-slate-200 leading-tight truncate">{d.co}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{d.enq}</div>
                    </div>
                  </div>
                  <div className="font-bold text-sm text-indigo-600 dark:text-indigo-400">{d.val}</div>
                  <div>
                    <div className="flex justify-between text-[11px] mb-1.5">
                      <span className="text-slate-400">Win prob.</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{d.prob}%</span>
                    </div>
                    <Progress value={d.prob} className="h-1" />
                  </div>
                  <StatusPill label={`${d.age}d old`} cls={d.ageCls} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: MES — Forging ───────────────────────────────────────────────────────

function MESForging() {
  return (
    <div className="space-y-6">
      <PageHeader title="Forging Department" subtitle="Day Shift · Supervisor: Rajesh Kumar · 06:00 AM – 02:00 PM">
        <Button variant="outline" size="sm">Shift Handover</Button>
        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white border-0"><Plus className="h-4 w-4 mr-1.5" />Log Production</Button>
      </PageHeader>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Active Work Orders" value="8" sub="3 high priority" icon={Layers} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="2 added today" trendUp={true} />
        <KpiCard label="Pieces Forged Today" value="347" sub="Target: 400 pcs" icon={Package} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="86.7% of target" trendUp={true} />
        <KpiCard label="Line Efficiency" value="84%" sub="Rolling 7-day avg" icon={Activity} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="+3% vs yesterday" trendUp={true} />
        <KpiCard label="Breakdown Alerts" value="1" sub="SHB-002 offline" icon={AlertCircle} iconBg="bg-red-50 dark:bg-red-950/40" iconColor="text-red-500 dark:text-red-400" trend="Since 06:40 AM" trendUp={false} />
      </div>

      {/* WIP Table + Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* WIP Queue */}
        <Card className={`xl:col-span-3 ${CARD_CLS}`}>
          <CardHeader className="px-6 pt-6 pb-3">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">WIP Queue</CardTitle>
            <CardDescription className="text-xs text-slate-400">Active work orders in the forging department</CardDescription>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50">
                  {["WO #", "Part Name", "Material", "Heat No.", "Qty", "Operator", "Stage", "Progress", "Status"].map(h => (
                    <th key={h} className="text-left px-5 py-3 first:pl-6 last:pr-6 text-[10px] font-bold text-slate-400 uppercase tracking-[0.08em] whitespace-nowrap border-b border-slate-100 dark:border-slate-700">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {wipQueue.map(r => (
                  <tr key={r.wo} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors cursor-pointer">
                    <td className="px-5 py-3.5 pl-6 font-mono text-xs text-slate-400 whitespace-nowrap">{r.wo}</td>
                    <td className="px-5 py-3.5 font-semibold text-sm text-slate-800 dark:text-slate-200 whitespace-nowrap">{r.part}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-500 whitespace-nowrap">{r.mat}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-400 whitespace-nowrap">{r.heat}</td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-slate-600 dark:text-slate-400">{r.qty}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.op}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">{r.stage}</td>
                    <td className="px-5 py-3.5 min-w-[100px]">
                      <div className="flex items-center gap-2">
                        <Progress value={r.pct} className="h-1.5 flex-1" />
                        <span className="text-xs font-semibold tabular-nums w-8 text-right text-slate-600 dark:text-slate-400">{r.pct}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 pr-6">
                      <StatusPill label={r.status} cls={r.sc} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Alerts — left-border strip pattern */}
        <Card className={CARD_CLS}>
          <CardContent className="p-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-5">Alerts & Notices</div>
            <div className="space-y-5">
              {[
                {
                  icon: AlertCircle, title: "Breakdown: SHB-002",
                  sub: "Shot Blast Cabinet offline · Raised 2h ago",
                  urgency: "CRITICAL",
                  borderCls: "border-l-red-500",
                  iconColor: "text-red-500",
                  badgeCls: "bg-red-50 text-red-700",
                },
                {
                  icon: Clock, title: "PM Due: FRN-003",
                  sub: "Pit Furnace #3 overdue by 3 days",
                  urgency: "OVERDUE",
                  borderCls: "border-l-amber-500",
                  iconColor: "text-amber-500",
                  badgeCls: "bg-amber-50 text-amber-700",
                },
                {
                  icon: Info, title: "HT Batch Ready",
                  sub: "HN-2026-089 cleared for dispatch",
                  urgency: "INFO",
                  borderCls: "border-l-slate-300",
                  iconColor: "text-slate-400",
                  badgeCls: "bg-slate-100 text-slate-600",
                },
              ].map((a, i) => {
                const Icon = a.icon;
                return (
                  <div key={i} className={`flex gap-3 pl-3 border-l-[3px] ${a.borderCls}`}>
                    <Icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${a.iconColor}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{a.title}</span>
                        <StatusPill label={a.urgency} cls={a.badgeCls} />
                      </div>
                      <div className="text-xs text-slate-400 leading-snug">{a.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ─── Tab: CMMS ────────────────────────────────────────────────────────────────

function CMMSDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Equipment Master" subtitle="142 equipment registered · 3 breakdowns · 8 PM due this week">
        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white border-0"><Plus className="h-4 w-4 mr-1.5" />Add Equipment</Button>
      </PageHeader>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Operational" value="128" sub="of 142 equipment" icon={CheckCircle2} iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400" trend="90.1% availability" trendUp={true} />
        <KpiCard label="Due for PM" value="8" sub="This week" icon={Wrench} iconBg="bg-red-50 dark:bg-red-950/40" iconColor="text-red-500 dark:text-red-400" trend="3 overdue" trendUp={false} />
        <KpiCard label="In Breakdown" value="3" sub="Active breakdowns" icon={AlertCircle} iconBg="bg-red-50 dark:bg-red-950/40" iconColor="text-red-500 dark:text-red-400" trend="↑ 1 new today" trendUp={false} />
        <KpiCard label="MTBF (avg)" value="412h" sub="Mean time between failures" icon={Clock} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="+18h vs last month" trendUp={true} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {equipment.map(eq => (
          <Card key={eq.id} className={`${CARD_CLS} cursor-pointer hover-elevate`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-mono text-[10px] text-slate-400 tracking-wide">{eq.id}</div>
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-200 mt-1">{eq.name}</div>
                </div>
                <StatusPill label={eq.status} cls={eq.sc} />
              </div>
              <div className="mb-5">
                <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 mb-2">Health Score</div>
                <HealthBar pct={eq.health} />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs mb-5">
                <div><span className="text-slate-400">Type · </span><span className="font-medium text-slate-700 dark:text-slate-300">{eq.type}</span></div>
                <div><span className="text-slate-400">Dept · </span><span className="font-medium text-slate-700 dark:text-slate-300">{eq.dept}</span></div>
                <div><span className="text-slate-400">Last PM · </span><span className="font-medium text-slate-700 dark:text-slate-300">{eq.lastPM}</span></div>
                <div>
                  <span className="text-slate-400">Next PM · </span>
                  <span className={`font-medium ${eq.daysLeft < 0 ? "text-red-500" : eq.daysLeft < 14 ? "text-amber-600" : "text-slate-700 dark:text-slate-300"}`}>{eq.nextPM}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" className="text-xs flex-1 text-slate-600">View 360°</Button>
                <Button size="sm" variant="outline" className="text-xs flex-1">Log Reading</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Finance ─────────────────────────────────────────────────────────────

function FinanceDashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="ERP Dashboard" subtitle="FY 2025-26 · As of 3 March 2026 · Consolidated view">
        <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1.5" />Download MIS</Button>
        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white border-0"><Plus className="h-4 w-4 mr-1.5" />New Journal</Button>
      </PageHeader>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Revenue MTD" value="₹4.2 Cr" sub="Feb 2026" icon={TrendingUp} iconBg="bg-emerald-50 dark:bg-emerald-950/40" iconColor="text-emerald-600 dark:text-emerald-400" trend="+18% vs last month" trendUp={true} />
        <KpiCard label="AR Outstanding" value="₹12.8 Cr" sub="62 open invoices" icon={BarChart3} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="₹1.2 Cr overdue" trendUp={false} />
        <KpiCard label="AP Overdue" value="₹3.1 Cr" sub="14 vendors affected" icon={AlertCircle} iconBg="bg-red-50 dark:bg-red-950/40" iconColor="text-red-500 dark:text-red-400" trend="2 MSME critical" trendUp={false} />
        <KpiCard label="Bank Balance" value="₹8.4 Cr" sub="3 bank accounts" icon={Banknote} iconBg="bg-indigo-50 dark:bg-indigo-950/40" iconColor="text-indigo-600 dark:text-indigo-400" trend="Sufficient liquidity" trendUp={true} />
      </div>

      {/* Charts + AR Aging */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Budget Chart — bars (budget) + line (actual) */}
        <Card className={`xl:col-span-3 ${CARD_CLS}`}>
          <CardHeader className="px-6 pt-6 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">Actual vs Budget</CardTitle>
            <CardDescription className="text-xs text-slate-400">Monthly performance · ₹ Lakhs · FY 2025-26</CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <ResponsiveContainer width="100%" height={210}>
              <ComposedChart data={budgetData} margin={{ right: 4 }}>
                <CartesianGrid strokeDasharray="4 4" stroke={C.border} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}L`} />
                <Tooltip
                  formatter={(v: any, n: string) => [`₹${v}L`, n]}
                  contentStyle={{ fontSize: 12, borderRadius: 12, border: "none", boxShadow: "0 4px 24px rgba(0,0,0,0.12)" }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
                <Bar dataKey="budget" name="Budget" fill={C.muted} radius={[4, 4, 0, 0]} />
                <Line dataKey="actual" name="Actual" stroke={C.indigo} strokeWidth={2.5} dot={{ r: 3, fill: C.indigo }} type="monotone" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AR Aging — colour is data-meaningful here */}
        <Card className={`xl:col-span-2 ${CARD_CLS}`}>
          <CardHeader className="px-6 pt-6 pb-2">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">AR Aging</CardTitle>
            <CardDescription className="text-xs text-slate-400">Receivables by bucket</CardDescription>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                  <th className="text-left px-5 pl-6 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.08em]">Customer</th>
                  <th className="text-right px-3 py-2.5 text-[10px] font-bold text-emerald-600 uppercase tracking-[0.08em]">0–30d</th>
                  <th className="text-right px-3 py-2.5 text-[10px] font-bold text-amber-600 uppercase tracking-[0.08em]">31–60d</th>
                  <th className="text-right px-3 py-2.5 text-[10px] font-bold text-orange-600 uppercase tracking-[0.08em]">61–90d</th>
                  <th className="text-right px-3 pr-6 py-2.5 text-[10px] font-bold text-red-600 uppercase tracking-[0.08em]">&gt;90d</th>
                </tr>
              </thead>
              <tbody>
                {arAging.map(r => (
                  <tr key={r.customer} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors cursor-pointer">
                    <td className="px-5 pl-6 py-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">{r.customer}</td>
                    <td className="px-3 py-3 text-right text-emerald-700 dark:text-emerald-400 tabular-nums">{r.d30}</td>
                    <td className="px-3 py-3 text-right text-amber-700 dark:text-amber-400 tabular-nums">{r.d60}</td>
                    <td className="px-3 py-3 text-right text-orange-700 dark:text-orange-400 tabular-nums">{r.d90}</td>
                    <td className="px-3 pr-6 py-3 text-right text-red-700 dark:text-red-400 tabular-nums font-semibold">{r.d90p}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className={CARD_CLS}>
        <CardHeader className="px-6 pt-6 pb-3">
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-slate-200">Recent Transactions</CardTitle>
            <button className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center gap-1">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                {["Date", "Type", "Reference", "Party", "Amount", "Status"].map(h => (
                  <th key={h} className="text-left px-5 first:pl-6 last:pr-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.08em] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentTx.map(r => (
                <tr key={r.ref} className="border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors cursor-pointer">
                  <td className="px-5 pl-6 py-3.5 text-xs text-slate-400 whitespace-nowrap">{r.date}</td>
                  <td className="px-5 py-3.5"><StatusPill label={r.type} cls="bg-slate-100 text-slate-600" /></td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-400 whitespace-nowrap">{r.ref}</td>
                  <td className="px-5 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">{r.party}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">{r.amount}</td>
                  <td className="px-5 pr-6 py-3.5"><StatusPill label={r.status} cls={r.statusSc} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Simulated Sidebar ────────────────────────────────────────────────────────

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: Users, label: "CRM" },
  { icon: Factory, label: "MES" },
  { icon: Wrench, label: "CMMS" },
  { icon: BarChart3, label: "Finance" },
  { icon: Warehouse, label: "WMS" },
  { icon: Package, label: "SCM" },
  { icon: ShieldCheck, label: "EHS" },
];

function SimulatedSidebar({ active }: { active: string }) {
  const moduleLabel =
    active === "crm" ? "CRM" :
    active === "pipeline" ? "CRM" :
    active === "mes" ? "MES" :
    active === "cmms" ? "CMMS" : "Finance";

  return (
    <div className="w-60 flex-shrink-0 h-full flex flex-col" style={{ backgroundColor: "#0D1117" }}>
      {/* Logo */}
      <div className="px-5 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg">
            <span className="text-white font-bold text-sm tracking-tight">OF</span>
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">Ommi Forge</div>
            <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>ERP Suite</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 px-3 py-4 space-y-0.5 overflow-auto">
        {sidebarItems.map(item => {
          const Icon = item.icon;
          const isActive = item.label === moduleLabel;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-colors"
              style={
                isActive
                  ? { backgroundColor: "rgba(99,102,241,0.12)", borderLeft: "3px solid #6366f1", color: "#fff", fontWeight: 600 }
                  : { color: "rgba(255,255,255,0.45)" }
              }
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>

      {/* User chip */}
      <div className="px-3 pb-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2.5 pt-4">
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold" style={{ backgroundColor: "rgba(99,102,241,0.2)", color: "#a5b4fc" }}>AD</div>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate" style={{ color: "#fff" }}>Admin User</div>
            <div className="text-xs truncate" style={{ color: "rgba(255,255,255,0.35)" }}>Super Admin</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TABS = [
  { id: "crm", label: "CRM Dashboard" },
  { id: "pipeline", label: "Sales Pipeline" },
  { id: "mes", label: "MES — Forging" },
  { id: "cmms", label: "CMMS" },
  { id: "finance", label: "Finance" },
];

const breadcrumb: Record<string, string> = {
  crm: "CRM Dashboard",
  pipeline: "Sales Pipeline",
  mes: "MES — Forging",
  cmms: "Equipment Master",
  finance: "ERP Finance",
};

export default function UIPreview() {
  const [activeTab, setActiveTab] = useState("crm");

  return (
    <div className="flex h-[calc(100vh-56px)] overflow-hidden bg-background">
      <SimulatedSidebar active={activeTab} />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-14 flex-shrink-0 flex items-center justify-between px-6 bg-white dark:bg-card border-b border-slate-100 dark:border-border gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 text-xs hidden sm:block">Ommi Forge ERP</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 hidden sm:block" />
            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate text-sm">{breadcrumb[activeTab]}</span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button size="icon" variant="ghost" className="relative text-slate-500">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 border-2 border-white" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold flex items-center justify-center mx-1">AD</div>
            <ThemeToggle />
          </div>
        </header>

        {/* Tab nav */}
        <div className="flex-shrink-0 flex items-end gap-0 px-6 bg-white dark:bg-card border-b border-slate-100 dark:border-border overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content — cool off-white background, cards are white */}
        <main className="flex-1 overflow-auto p-6 bg-[#f4f6fa] dark:bg-slate-900">
          {activeTab === "crm" && <CRMDashboard />}
          {activeTab === "pipeline" && <SalesPipeline />}
          {activeTab === "mes" && <MESForging />}
          {activeTab === "cmms" && <CMMSDashboard />}
          {activeTab === "finance" && <FinanceDashboard />}
        </main>
      </div>
    </div>
  );
}
