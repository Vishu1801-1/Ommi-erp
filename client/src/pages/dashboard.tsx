import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/ui/page-header";
import { RoutingQueueCard } from "@/components/routing-queue-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Activity,
  BarChart3,
  Clock,
  ClipboardCheck,
  Factory,
  ShoppingCart,
  FileText,
  Truck,
  Flame,
  Package,
  Users,
  IndianRupee,
  Target,
  Zap,
  CircleAlert,
  Wrench,
  Shield,
  Beaker,
  Ruler,
  FlaskConical,
  HardHat,
  Warehouse,
  Settings,
  Eye,
  Hammer,
  Gauge,
  Search,
  ClipboardList,
  Boxes,
  Receipt,
  AlertCircle,
} from "lucide-react";
import { Link } from "wouter";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { usePermissions } from "@/hooks/use-permissions";
import { DEPARTMENT_LABELS } from "@shared/permissions";
import { PendingTasksPanel } from "@/components/pending-tasks-panel";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";

const DEPT_TO_STAGE_TYPE: Record<string, string> = {
  CUTTING: "CUTTING",
  FORGING: "FORGING",
  HEAT_TREATMENT: "HEAT_TREATMENT",
  SHOT_BLASTING: "SHOT_BLASTING",
  FETTLING: "FETTLING",
  MACHINING: "MACHINING",
  SURFACE_FINISHING: "SURFACE_FINISHING",
  PACKING: "PACKAGING_DISPATCH",
};

interface PerformanceData {
  performanceScore: number;
  zone: "green" | "yellow" | "red";
  greeting_mood: string;
  push_messages: string[];
  kpis: {
    fulfillmentRate: number;
    productionRate: number;
    orderClosureRate: number;
    overdueCount: number;
    totalRevenue: number;
    avgInvoice: number;
    currentMonthRevenue: number;
    revenueTrend: number;
    totalOrders: number;
    activeOrders: number;
    closedOrders: number;
    totalWO: number;
    completedWO: number;
    activeWO: number;
    totalInvoices: number;
    totalOrderedQty: number;
    totalDispatchedQty: number;
    totalOrderValue: number;
    pendingLines: number;
    activeOrdersTonnage: number;
    activeOrdersValue: number;
    activeOrdersCount: number;
    productionTonnage: number;
    productionValue: number;
    overdueValue: number;
    overdueTonnage: number;
    overdueLines: number;
    revenueL12M: number;
    revenueFY: number;
  };
  ordersByStatus: Record<string, number>;
  woByStatus: Record<string, number>;
  monthlyRevenue: { month: string; revenue: number; invoices: number }[];
  topCustomers: { name: string; orders: number; revenue: number }[];
  recentOrders: { orderNumber: string; status: string; date: string; customer: string }[];
  recentInvoices: { invoiceNumber: string; amount: number; status: string; date: string; customer: string }[];
}

interface PendingWork {
  [key: string]: number;
}

const formatCurrency = (n: number): string => {
  const v = Number(n) || 0;
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)} Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)} L`;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
  return v.toLocaleString("en-IN");
};

const formatNumber = (n: number): string => {
  const v = Number(n) || 0;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return v.toLocaleString("en-IN");
};

const formatTonnage = (mt: number): string => {
  const v = Number(mt) || 0;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k MT`;
  return `${v.toLocaleString("en-IN")} MT`;
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getStatusMessage(data: PerformanceData): string {
  if (data.zone === "green") return "Operations are running strong. Let's keep this momentum.";
  if (data.zone === "yellow") return "Some areas need your attention. Let's tighten things up.";
  return "Performance is critical. Immediate action is needed.";
}

const zoneColors = {
  green: { bg: "bg-emerald-500/10 dark:bg-emerald-500/15", text: "text-emerald-700 dark:text-emerald-400", border: "border-emerald-500/30", ring: "ring-emerald-500/20" },
  yellow: { bg: "bg-amber-500/10 dark:bg-amber-500/15", text: "text-amber-700 dark:text-amber-400", border: "border-amber-500/30", ring: "ring-amber-500/20" },
  red: { bg: "bg-red-500/10 dark:bg-red-500/15", text: "text-red-700 dark:text-red-400", border: "border-red-500/30", ring: "ring-red-500/20" },
};

const STATUS_COLORS: Record<string, string> = {
  OPEN: "hsl(30, 100%, 55%)",
  CLOSED: "hsl(152, 45%, 35%)",
  CONFIRMED: "hsl(199, 89%, 48%)",
  IN_PROGRESS: "hsl(30, 100%, 55%)",
  DRAFT: "hsl(150, 5%, 60%)",
  COMPLETED: "hsl(152, 45%, 35%)",
  RELEASED: "hsl(280, 55%, 55%)",
};

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Open",
  CLOSED: "Closed",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In Progress",
  DRAFT: "Draft",
  COMPLETED: "Completed",
  RELEASED: "Released",
};

function ScoreGauge({ score, zone }: { score: number; zone: string }) {
  const zc = zoneColors[zone as keyof typeof zoneColors];
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-36 h-36 mx-auto" data-testid="gauge-performance-score">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
        <circle
          cx="60" cy="60" r="54" fill="none"
          stroke={zone === "green" ? "hsl(152, 45%, 35%)" : zone === "yellow" ? "hsl(40, 96%, 50%)" : "hsl(0, 84%, 55%)"}
          strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold tracking-tight ${zc.text}`}>{score}</span>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Score</span>
      </div>
    </div>
  );
}

function PerformanceBar({ label, value, icon: Icon, testId }: { label: string; value: number; icon: any; testId?: string }) {
  const color = value >= 80 ? "bg-emerald-500" : value >= 60 ? "bg-amber-500" : "bg-red-500";
  const textColor = value >= 80 ? "text-emerald-600 dark:text-emerald-400" : value >= 60 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";

  return (
    <div className="space-y-1.5" data-testid={testId}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
        <span className={`text-xs font-semibold ${textColor}`} data-testid={testId ? `${testId}-value` : undefined}>{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-700 ease-out`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function KpiCard({ title, value, sub, icon: Icon, href, testId, alert }: {
  title: string; value: string; sub?: string; icon: any; href?: string; testId: string; alert?: boolean;
}) {
  const content = (
    <Card className={`${href ? "hover-elevate cursor-pointer" : ""} ${alert ? "border border-red-500/30" : ""}`} data-testid={testId}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs text-muted-foreground font-medium">{title}</span>
          <Icon className={`w-4 h-4 ${alert ? "text-red-500" : "text-muted-foreground/50"}`} />
        </div>
        <p className={`text-2xl font-bold tracking-tight ${alert ? "text-red-600 dark:text-red-400" : ""}`} data-testid={`${testId}-value`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>}
      </CardContent>
    </Card>
  );
  if (href) return <Link href={href} data-testid={`link-${testId}`}>{content}</Link>;
  return content;
}

type AccentColor = "blue" | "violet" | "green" | "emerald" | "amber" | "slate" | "orange" | "red";

const ACCENT_BAR_COLOR: Record<AccentColor, string> = {
  blue:    "#2558d4",
  violet:  "#7c3aed",
  green:   "#2c9e6a",
  emerald: "#2c9e6a",
  amber:   "#e07830",
  slate:   "#6b7280",
  orange:  "#e07830",
  red:     "#d44040",
};

function KpiCardAccented({ title, value, sub, icon: Icon, href, testId, alert, accent, trend, sparkData }: {
  title: string; value: string; sub?: string; icon: any; href?: string; testId: string;
  alert?: boolean; accent?: AccentColor; trend?: number; sparkData?: number[];
}) {
  const barColor = accent ? ACCENT_BAR_COLOR[accent] : "#e07830";
  const content = (
    <Card
      className={`relative overflow-hidden ${href ? "hover-elevate cursor-pointer" : ""} ${alert ? "border-red-500/30" : ""}`}
      data-testid={testId}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-[4px] rounded-l-xl"
        style={{ background: barColor }}
      />
      <CardContent className="pl-6 pr-5 pt-5 pb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] uppercase tracking-[.06em] text-muted-foreground font-medium">{title}</span>
          <Icon className={`w-4 h-4 ${alert ? "text-red-500" : "text-muted-foreground/40"}`} />
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className={`text-[28px] font-semibold leading-none tracking-tight ${alert ? "text-red-600 dark:text-red-400" : ""}`} data-testid={`${testId}-value`}>{value}</p>
            {trend !== undefined && (
              <p className={`text-xs mt-1.5 font-medium flex items-center gap-0.5 ${trend >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(trend)}%
              </p>
            )}
            {sub && <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>}
          </div>
          {sparkData && sparkData.length > 0 && (
            <div className="w-16 h-8 opacity-60">
              <AreaChart width={64} height={32} data={sparkData.map((v, i) => ({ v, i }))}>
                <Area type="monotone" dataKey="v" stroke={barColor} fill={`${barColor}25`} strokeWidth={1.5} dot={false} />
              </AreaChart>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
  if (href) return <Link href={href} data-testid={`link-${testId}`}>{content}</Link>;
  return content;
}

function QuickActionItem({ label, icon: Icon, href, testId }: { label: string; icon: any; href: string; testId: string }) {
  return (
    <Link href={href}>
      <div data-testid={testId} className="flex items-center gap-3 p-2.5 rounded-md hover-elevate cursor-pointer">
        <Icon className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm">{label}</span>
        <ArrowRight className="w-3 h-3 text-muted-foreground/40 ml-auto" />
      </div>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-muted rounded w-64" />
        <div className="h-4 bg-muted rounded w-96" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}><CardContent className="p-5"><div className="h-20 bg-muted rounded" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}><CardContent className="p-5"><div className="h-48 bg-muted rounded" /></CardContent></Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function DirectorDashboard({ data }: { data: PerformanceData }) {
  const zc = zoneColors[data.zone];
  const greeting = getGreeting();
  const statusMsg = getStatusMessage(data);
  const pipelineData = Object.entries(data.ordersByStatus)
    .filter(([status]) => status !== "CANCELLED")
    .map(([status, count]) => ({
      name: STATUS_LABELS[status] || status,
      value: count,
      fill: STATUS_COLORS[status] || "hsl(var(--muted))",
    }));

  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader
        title="Business Overview"
        subtitle="Live operational snapshot for Ommi Forge"
        badge={data.zone === "green" ? "On Track" : data.zone === "yellow" ? "Needs Attention" : "Critical"}
      />

      <div
        className="border-l-4 border-[#e07830] rounded-md px-4 py-3 bg-[#ffe9dc] dark:bg-[#332017] text-[13px]"
        data-testid="div-push-messages"
      >
        <div className="flex items-start gap-3">
          {data.zone === "red" ? (
            <CircleAlert className={`w-4 h-4 mt-0.5 flex-shrink-0 ${zc.text}`} />
          ) : data.zone === "yellow" ? (
            <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${zc.text}`} />
          ) : (
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <div className="space-y-1">
            {data.push_messages.length > 0 ? (
              data.push_messages.map((msg, i) => (
                <p key={i} className={`${i === 0 ? `font-semibold ${zc.text}` : "text-muted-foreground dark:text-[#ffcfb0]/70"}`}>{msg}</p>
              ))
            ) : (
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">All systems normal — no alerts today</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="emerald" trend={data.kpis.revenueTrend}
          sparkData={data.monthlyRevenue.slice(-6).map((m) => m.revenue)}
          title="This Month (Pre-GST)" value={formatCurrency(data.kpis.currentMonthRevenue)} icon={IndianRupee} href="/invoices" testId="card-kpi-revenue"
          sub={`L12M: ${formatCurrency(data.kpis.revenueL12M)} | FY: ${formatCurrency(data.kpis.revenueFY)}`} />
        <KpiCardAccented accent="violet"
          title="Pending Order Value" value={formatCurrency(data.kpis.totalOrderValue)} icon={Target} href="/pending-orders" testId="card-kpi-order-value"
          sub={`${data.kpis.pendingLines} job cards | ${formatTonnage(data.kpis.activeOrdersTonnage)}`} />
        <KpiCardAccented accent="blue"
          title="Pending Order Qty" value={formatNumber(data.kpis.totalOrderedQty)} icon={Package} href="/pending-orders" testId="card-kpi-order-qty"
          sub={`${formatNumber(data.kpis.totalDispatchedQty)} dispatched (${data.kpis.fulfillmentRate}%)`} />
        <KpiCardAccented accent="blue"
          title="Open Sales Orders" value={String(data.kpis.activeOrdersCount)} icon={ShoppingCart} href="/pending-orders" testId="card-kpi-orders"
          sub={`${formatCurrency(data.kpis.activeOrdersValue)} | ${formatTonnage(data.kpis.activeOrdersTonnage)}`} />
        <KpiCardAccented accent="green"
          title="Production" value={formatTonnage(data.kpis.productionTonnage)} icon={Factory} href="/mes/work-orders" testId="card-kpi-production"
          sub={`${formatCurrency(data.kpis.productionValue)} | ${formatNumber(data.kpis.activeWO)} active / ${formatNumber(data.kpis.completedWO)} completed`} />
        <KpiCardAccented accent="red" alert={data.kpis.overdueCount > 100}
          title="Overdue (>90d)" value={formatNumber(data.kpis.overdueCount)} icon={AlertTriangle} testId="card-kpi-overdue"
          sub={`${formatCurrency(data.kpis.overdueValue)} at risk | ${formatTonnage(data.kpis.overdueTonnage)}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-4" data-testid="card-performance-score">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Forge Performance</CardTitle>
            <p className="text-xs text-muted-foreground">Composite operational health score</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <ScoreGauge score={data.performanceScore} zone={data.zone} />
            <div className="space-y-3">
              <PerformanceBar label="Dispatch Fulfillment" value={data.kpis.fulfillmentRate} icon={Truck} testId="bar-fulfillment" />
              <PerformanceBar label="Production Completion" value={data.kpis.productionRate} icon={Factory} testId="bar-production" />
              <PerformanceBar label="Order Closure Rate" value={data.kpis.orderClosureRate} icon={CheckCircle2} testId="bar-order-closure" />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8" data-testid="card-revenue-trend">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base font-semibold">Sales Trend (Pre-GST)</CardTitle>
              <p className="text-xs text-muted-foreground">Monthly invoiced sales excl. GST (last 12 months)</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" data-testid="badge-revenue-l12m">L12M: {formatCurrency(data.kpis.revenueL12M)}</Badge>
              <Badge variant="secondary" data-testid="badge-revenue-fy">FY: {formatCurrency(data.kpis.revenueFY)}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]" data-testid="chart-monthly-revenue">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlyRevenue} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(152, 45%, 35%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(152, 45%, 35%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    tickFormatter={(v) => { const [, m] = v.split("-"); const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]; return months[parseInt(m) - 1] || v; }} />
                  <YAxis axisLine={false} tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    tickFormatter={(v) => formatCurrency(v)} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(value: number) => [`${formatCurrency(value)}`, "Sales (Pre-GST)"]}
                    labelFormatter={(label) => { const [y, m] = label.split("-"); const months = ["January","February","March","April","May","June","July","August","September","October","November","December"]; return `${months[parseInt(m) - 1]} ${y}`; }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(152, 45%, 35%)" strokeWidth={2} fill="url(#revGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5" data-testid="card-order-pipeline">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Order Pipeline</CardTitle>
            <p className="text-xs text-muted-foreground">Sales orders by status</p>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                    tickFormatter={(v) => formatNumber(v)} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} width={85}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                    formatter={(value: number) => [formatNumber(value), "Orders"]} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {pipelineData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4" data-testid="card-top-customers">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base font-semibold">Top Customers</CardTitle>
              <p className="text-xs text-muted-foreground">By order volume</p>
            </div>
            <Link href="/parties">
              <Button variant="ghost" size="sm" data-testid="link-view-all-customers">
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {data.topCustomers.slice(0, 6).map((c, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-2 border-b border-border/40 last:border-0" data-testid={`row-top-customer-${i}`}>
                  <p className="text-sm font-medium truncate min-w-0 flex-1">{c.name}</p>
                  <Badge variant="secondary" className="flex-shrink-0">{c.orders} orders</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3" data-testid="card-quick-actions">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-[10px]">
              {[
                { label: "View Order Book", href: "/pending-orders", icon: Target },
                { label: "Production Status", href: "/mes/production-head", icon: Factory },
                { label: "Customer Performance", href: "/crm", icon: Users },
                { label: "Financial Summary", href: "/invoices", icon: IndianRupee },
                { label: "New Enquiry", href: "/enquiries", icon: FileText },
                { label: "Book Customer PO", href: "/po-booking", icon: ClipboardCheck },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <div
                    className="border border-border rounded-lg p-[10px] bg-muted/40 text-[13px] text-center cursor-pointer hover:border-[#e07830] transition-colors flex flex-col items-center gap-1.5"
                    data-testid={`action-dir-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className="w-4 h-4 text-muted-foreground" />
                    {item.label}
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-recent-orders">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
            <Link href="/sales-orders">
              <Button variant="ghost" size="sm" data-testid="link-view-all-orders">View All <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {data.recentOrders.map((order, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-2.5 border-b border-border/40 last:border-0" data-testid={`row-recent-order-${i}`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <FileText className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{order.customer || "—"}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" data-testid={`badge-order-status-${i}`}>{STATUS_LABELS[order.status] || order.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-recent-invoices">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <CardTitle className="text-base font-semibold">Recent Invoices</CardTitle>
            <Link href="/invoices">
              <Button variant="ghost" size="sm" data-testid="link-view-all-invoices">View All <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {data.recentInvoices.map((inv, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-2.5 border-b border-border/40 last:border-0" data-testid={`row-recent-invoice-${i}`}>
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <IndianRupee className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{inv.invoiceNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{inv.customer || "—"}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium flex-shrink-0" data-testid={`text-invoice-amount-${i}`}>{formatCurrency(inv.amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <APQPHealthSummaryCard />
    </div>
  );
}

function MarketingDashboard({ data, pending }: { data: PerformanceData; pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Your sales pipeline at a glance" badge="Marketing" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Open Enquiries" value={String(pending.pendingEnquiries || 0)} icon={FileText} href="/enquiries" testId="card-mkt-enquiries" />
        <KpiCardAccented accent="amber" title="Pending Quotations" value={String(pending.pendingQuotations || 0)} icon={ClipboardList} href="/quotations" testId="card-mkt-quotations" />
        <KpiCardAccented accent="emerald" title="This Month Revenue" value={formatCurrency(data.kpis.currentMonthRevenue)} icon={IndianRupee} href="/invoices" testId="card-mkt-revenue" />
        <KpiCardAccented accent="violet" title="Active Orders" value={String(data.kpis.activeOrdersCount)} icon={ShoppingCart} href="/pending-orders" testId="card-mkt-orders" sub={formatCurrency(data.kpis.activeOrdersValue)} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-mkt-top-customers">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Top Customers</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1">
              {data.topCustomers.slice(0, 8).map((c, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-2 border-b border-border/40 last:border-0">
                  <p className="text-sm font-medium truncate min-w-0 flex-1">{c.name}</p>
                  <Badge variant="secondary" className="flex-shrink-0">{c.orders} orders</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-mkt-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="New Enquiry" icon={FileText} href="/enquiries" testId="action-mkt-new-enquiry" />
            <QuickActionItem label="Book Customer PO" icon={ClipboardCheck} href="/po-booking" testId="action-mkt-book-po" />
            <QuickActionItem label="Dispatches" icon={Truck} href="/dispatches" testId="action-mkt-dispatches" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DesignDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Product design and process planning overview" badge="Design" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="amber" title="Products Pending Process Plan" value={String(pending.productsNeedingProcessPlan || 0)} icon={ClipboardList} href="/products" testId="card-des-process" />
        <KpiCardAccented accent="blue" title="Pending Design Review" value={String(pending.pendingDesignReview || 0)} icon={Search} href="/enquiries" testId="card-des-review" />
        <KpiCardAccented accent="green" title="Products Total" value={String(pending.totalProducts || 0)} icon={Boxes} href="/products" testId="card-des-total" />
        <KpiCardAccented accent="green" title="APQP Docs Approved" value={String(pending.apqpApprovedProducts || 0)} icon={CheckCircle2} href="/engineering/process-workspace" testId="card-des-apqp-approved" />
        <KpiCardAccented accent="red" alert={(pending.apqpOpenHighPriority || 0) > 0} title="Open PFMEA H-Priority" value={String(pending.apqpOpenHighPriority || 0)} icon={AlertCircle} href="/engineering/process-workspace" testId="card-des-pfmea-high" />
        <KpiCardAccented accent="amber" alert={(pending.apqpOpsWithoutWI || 0) > 0} title="Operations Missing WI" value={String(pending.apqpOpsWithoutWI || 0)} icon={FileText} href="/engineering/process-workspace" testId="card-des-ops-wi" />
      </div>
      <RoutingQueueCard />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="DESIGN" />
        <Card data-testid="card-des-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-des-workspace" />
            <QuickActionItem label="Product Master" icon={Boxes} href="/products" testId="action-des-products" />
            <QuickActionItem label="Material Grades" icon={Beaker} href="/grades" testId="action-des-grades" />
            <QuickActionItem label="Tooling Master" icon={Hammer} href="/dies" testId="action-des-tooling" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ToolRoomDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Tool room operations and die management" badge="Tool Room" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="amber" title="Pending Tooling Review" value={String(pending.pendingToolingReview || 0)} icon={Wrench} href="/dies" testId="card-tr-review" />
        <KpiCardAccented accent="orange" title="Die Repairs Pending" value={String(pending.pendingDieRepairs || 0)} icon={Hammer} href="/toolroom/repairs" testId="card-tr-repairs" />
        <KpiCardAccented accent="red" alert={(pending.diesAtLifeLimit || 0) > 0} title="Dies at Life Limit" value={String(pending.diesAtLifeLimit || 0)} icon={AlertTriangle} href="/dies" testId="card-tr-life" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="TOOL_ROOM" />
        <Card data-testid="card-tr-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Tooling Master" icon={Hammer} href="/dies" testId="action-tr-dies" />
            <QuickActionItem label="Die Repairs" icon={Wrench} href="/toolroom/repairs" testId="action-tr-repairs" />
            <QuickActionItem label="Equipment" icon={Settings} href="/equipment" testId="action-tr-equipment" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProductionDashboard({ data, pending, department }: { data: PerformanceData; pending: PendingWork; department: string | null }) {
  const greeting = getGreeting();
  const deptLabel = department ? DEPARTMENT_LABELS[department] || department : "All Departments";
  const deptStageType = department ? DEPT_TO_STAGE_TYPE[department] : null;
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle={`Production overview — ${deptLabel}`} badge={deptLabel} />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="blue" title="Active Work Orders" value={String(data.kpis.activeWO)} icon={Factory} href="/mes/work-orders" testId="card-prod-active-wo" />
        <KpiCardAccented accent="violet" title="Production Tonnage" value={formatTonnage(data.kpis.productionTonnage)} icon={Gauge} testId="card-prod-tonnage" />
        <KpiCardAccented accent="amber" alert={data.kpis.productionRate < 60} title="Production Rate" value={`${data.kpis.productionRate}%`} icon={Activity} testId="card-prod-rate" />
        <KpiCardAccented accent="orange" alert={(pending.enquiryLinesNeedingProcessFlow || 0) > 0} title="Process Flow Pending" value={String(pending.enquiryLinesNeedingProcessFlow || 0)} icon={ClipboardList} href="/engineering/routing" testId="card-prod-process-flow" />
        <KpiCardAccented accent="emerald" title="WI Coverage" value={`${pending.apqpWICoveragePercent || 0}%`} icon={ClipboardCheck} href="/engineering/process-workspace" testId="card-prod-wi-coverage" />
        <KpiCardAccented accent="orange" alert={(pending.apqpOpsWithoutWI || 0) > 0} title="Ops Without Instructions" value={String(pending.apqpOpsWithoutWI || 0)} icon={AlertCircle} href="/engineering/process-workspace" testId="card-prod-ops-no-wi" />
      </div>
      {deptStageType && <DeptProcessPlanCard stageType={deptStageType} deptLabel={deptLabel} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="PRODUCTION_MANAGER" />
        <div className="space-y-4">
          <Card data-testid="card-prod-wo-status">
            <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Work Orders by Status</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(data.woByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between gap-3 py-1.5">
                    <span className="text-sm text-muted-foreground">{STATUS_LABELS[status] || status}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
                {Object.keys(data.woByStatus).length === 0 && (
                  <p className="text-sm text-muted-foreground py-4 text-center">No work orders found</p>
                )}
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-prod-actions">
            <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-prod-workspace" />
              <QuickActionItem label="Work Orders" icon={Factory} href="/mes/work-orders" testId="action-prod-wo" />
              <QuickActionItem label="Job Cards" icon={ClipboardList} href="/job-cards" testId="action-prod-jc" />
              <QuickActionItem label="Process Routing" icon={Settings} href="/engineering/routing" testId="action-prod-routing" />
              <QuickActionItem label="Daily Progress" icon={BarChart3} href="/daily-progress" testId="action-prod-daily" />
              <QuickActionItem label="Execution Board" icon={Activity} href="/work-order-board" testId="action-prod-board" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SupervisorDashboard({ data, pending, department }: { data: PerformanceData; pending: PendingWork; department: string | null }) {
  const greeting = getGreeting();
  const deptLabel = department ? DEPARTMENT_LABELS[department] || department : "All";
  const deptStageType = department ? DEPT_TO_STAGE_TYPE[department] : null;
  const wiCoverage = pending.apqpWICoveragePercent ?? 0;
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle={`Shift tasks — ${deptLabel}`} badge={`Supervisor: ${deptLabel}`} />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="blue" title="Active Work Orders" value={String(data.kpis.activeWO)} icon={Factory} href="/mes/work-orders" testId="card-sup-active-wo" />
        <KpiCardAccented accent="amber" alert={data.kpis.productionRate < 60} title="Production Rate" value={`${data.kpis.productionRate}%`} icon={Activity} testId="card-sup-rate" />
        <KpiCardAccented accent="green" title="Completed Today" value={String(data.kpis.completedWO)} icon={CheckCircle2} testId="card-sup-completed" />
        <KpiCardAccented accent="violet" title="Open Job Cards" value={String(pending.openJobCards || 0)} icon={ClipboardList} href="/job-cards" testId="card-sup-jc" />
        <KpiCardAccented accent={wiCoverage >= 80 ? "emerald" : "amber"} alert={wiCoverage < 50} title="WI Coverage" value={`${wiCoverage}%`} icon={ClipboardCheck} href="/engineering/process-workspace" testId="card-sup-wi-coverage" />
        <KpiCardAccented accent="orange" alert={(pending.apqpOpsWithoutWI || 0) > 0} title="Ops Without WI" value={String(pending.apqpOpsWithoutWI || 0)} icon={AlertCircle} href="/engineering/process-workspace" testId="card-sup-ops-no-wi" />
      </div>
      {deptStageType && <DeptProcessPlanCard stageType={deptStageType} deptLabel={deptLabel} />}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="SUPERVISOR" />
        <Card data-testid="card-sup-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-sup-workspace" />
            <QuickActionItem label="Execution Board" icon={Activity} href="/work-order-board" testId="action-sup-board" />
            <QuickActionItem label="Daily Progress" icon={BarChart3} href="/daily-progress" testId="action-sup-daily" />
            <QuickActionItem label="Job Cards" icon={ClipboardList} href="/job-cards" testId="action-sup-jc" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OperatorMyOpsPanel() {
  const { data: myWI = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/apqp/my-wi"],
  });
  if (isLoading) return (
    <Card data-testid="card-op-my-ops">
      <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">My Operations Today</CardTitle></CardHeader>
      <CardContent className="flex items-center justify-center py-8">
        <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </CardContent>
    </Card>
  );
  if (myWI.length === 0) return (
    <Card data-testid="card-op-my-ops">
      <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">My Operations Today</CardTitle></CardHeader>
      <CardContent className="flex flex-col items-center gap-2 py-8 text-muted-foreground text-sm">
        <Clock className="w-8 h-8 text-muted-foreground/40" />
        No operations assigned today
      </CardContent>
    </Card>
  );
  return (
    <Card data-testid="card-op-my-ops">
      <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">My Operations Today</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {myWI.slice(0, 5).map((op: any) => (
          <div key={op.id} data-testid={`op-card-${op.id}`} className="rounded-md border border-border p-3 space-y-2">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <p className="text-xs font-mono font-semibold text-muted-foreground">{op.jobCardNumber}</p>
                <p className="text-sm font-semibold leading-tight">{op.operationName || `OP${op.operationNumber}`}</p>
                <p className="text-xs text-muted-foreground">{op.partNumber} — {op.partName}</p>
              </div>
              <Badge variant={op.hasWI ? "secondary" : "outline"} className={op.hasWI ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/40" : "text-amber-600 dark:text-amber-400 border-amber-500/40"}>
                {op.hasWI ? "WI Available" : "No WI"}
              </Badge>
            </div>
            {op.processCharacteristics && Array.isArray(op.processCharacteristics) && op.processCharacteristics.length > 0 && (
              <div className="rounded-md bg-blue-50 dark:bg-blue-950/30 px-2.5 py-1.5 text-xs text-blue-700 dark:text-blue-300 flex flex-wrap gap-x-3 gap-y-1">
                {op.processCharacteristics.slice(0, 3).map((pc: any, i: number) => (
                  <span key={i}>{pc.parameterName}: <strong>{pc.target || "—"} {pc.unit}</strong></span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              {op.hasWI && (
                <Button size="sm" variant="default" asChild data-testid={`btn-view-wi-${op.id}`} className="flex-1">
                  <a href="/engineering/process-workspace">View Work Instructions</a>
                </Button>
              )}
              <Button size="sm" variant="outline" asChild data-testid={`btn-log-prod-${op.id}`} className="flex-1">
                <a href="/mes/work-orders">Log Production</a>
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function OperatorDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Your tasks for today" badge="Operator" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="amber" title="My Pending Tasks" value={String(pending.myPendingTasks || 0)} icon={ClipboardCheck} href="/action-board" testId="card-op-tasks" />
        <KpiCardAccented accent="blue" title="Open Job Cards" value={String(pending.openJobCards || 0)} icon={FileText} href="/job-cards" testId="card-op-jc" />
        <KpiCardAccented accent="green" title="Active Work Orders" value={String(pending.openWorkOrders || 0)} icon={Factory} href="/work-orders" testId="card-op-wo" />
        <KpiCardAccented accent="orange" title="Safety Incidents" value="0" icon={Shield} href="/ehs/incidents" testId="card-op-ehs" />
      </div>
      <OperatorMyOpsPanel />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="OPERATOR" />
        <Card data-testid="card-op-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-op-workspace" />
            <QuickActionItem label="Execution Board" icon={Activity} href="/work-order-board" testId="action-op-board" />
            <QuickActionItem label="Job Cards" icon={FileText} href="/job-cards" testId="action-op-jc" />
            <QuickActionItem label="Report Safety Incident" icon={AlertCircle} href="/ehs/incidents" testId="action-op-ehs" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function WarehouseDashboard({ data, pending }: { data: PerformanceData; pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Warehouse operations overview" badge="Warehouse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="amber" title="Pending GRNs" value={String(pending.pendingGRNs || 0)} icon={Package} href="/wms/goods-receipt" testId="card-wh-grns" />
        <KpiCardAccented accent="red" alert={(pending.lowStockAlerts || 0) > 0} title="Low Stock Items" value={String(pending.lowStockAlerts || 0)} icon={AlertTriangle} href="/wms" testId="card-wh-low" />
        <KpiCardAccented accent="blue" title="Pending Dispatches" value={String(pending.pendingDispatches || 0)} icon={Truck} href="/dispatches" testId="card-wh-dispatches" />
        <KpiCardAccented accent="green" title="Fulfillment Rate" value={`${data.kpis.fulfillmentRate}%`} icon={CheckCircle2} testId="card-wh-fulfillment" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="WAREHOUSE_MANAGER" />
        <Card data-testid="card-wh-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Stock Dashboard" icon={Warehouse} href="/wms" testId="action-wh-stock" />
            <QuickActionItem label="Goods Receipt" icon={Package} href="/wms/goods-receipt" testId="action-wh-grn" />
            <QuickActionItem label="Heat Numbers" icon={Flame} href="/wms/heat-numbers" testId="action-wh-heat" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PurchaseDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Procurement and purchase management" badge="Purchase" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Open Purchase Orders" value={String(pending.openPurchaseOrders || 0)} icon={ShoppingCart} href="/purchase-orders" testId="card-pur-po" />
        <KpiCardAccented accent="amber" title="Pending Requisitions" value={String(pending.pendingRequisitions || 0)} icon={ClipboardList} href="/purchase-requisitions" testId="card-pur-req" />
        <KpiCardAccented accent="violet" title="Deliveries Due" value={String(pending.deliveriesDue || 0)} icon={Truck} testId="card-pur-deliveries" />
        <KpiCardAccented accent="green" title="Pending GRNs" value={String(pending.pendingGRNs || 0)} icon={Package} href="/wms/goods-receipt" testId="card-pur-grns" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="PURCHASE_MANAGER" />
        <Card data-testid="card-pur-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Purchase Orders" icon={ShoppingCart} href="/purchase-orders" testId="action-pur-po" />
            <QuickActionItem label="Requisitions" icon={ClipboardList} href="/purchase-requisitions" testId="action-pur-req" />
            <QuickActionItem label="Suppliers" icon={Users} href="/parties" testId="action-pur-suppliers" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function APQPReviewQueueCard() {
  const { data: reviewQueue = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/apqp/review-queue"],
    queryFn: () => fetch("/api/apqp/review-queue").then(r => r.json()),
  });

  if (isLoading) return null;
  if (reviewQueue.length === 0) {
    return (
      <Card data-testid="card-apqp-review-queue">
        <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base font-semibold">APQP Pending Your Approval</CardTitle>
          <Link href="/engineering/process-workspace"><Button size="sm" variant="outline">Open Workspace</Button></Link>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 py-4 text-sm text-muted-foreground">
            <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
            All documents up to date — no pending approvals
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-apqp-review-queue">
      <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2 flex-wrap">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          APQP Pending Your Approval
          <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">{reviewQueue.length}</Badge>
        </CardTitle>
        <Link href="/engineering/process-workspace"><Button size="sm" variant="outline">Open Workspace</Button></Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-2 text-left font-medium">Part #</th>
                <th className="px-4 py-2 text-left font-medium hidden md:table-cell">Customer</th>
                <th className="px-4 py-2 text-center font-medium">Stages</th>
                <th className="px-4 py-2 text-center font-medium">H / M / L</th>
                <th className="px-4 py-2 text-center font-medium hidden md:table-cell">Waiting</th>
                <th className="px-4 py-2 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {reviewQueue.map((item: any) => (
                <tr key={item.productId} className={`border-b last:border-0 hover-elevate ${(item.daysWaiting || 0) > 3 ? "bg-amber-50/50 dark:bg-amber-900/10" : ""}`} data-testid={`apqp-review-row-${item.productId}`}>
                  <td className="px-4 py-2 font-mono font-medium">{item.partNumber}</td>
                  <td className="px-4 py-2 text-muted-foreground hidden md:table-cell">{item.customerName || "—"}</td>
                  <td className="px-4 py-2 text-center">{item.stageCount}</td>
                  <td className="px-4 py-2 text-center">
                    <span className="text-red-600 font-bold">{item.highPriority || 0}</span>
                    <span className="text-muted-foreground mx-1">/</span>
                    <span className="text-amber-600">{item.mediumPriority || 0}</span>
                    <span className="text-muted-foreground mx-1">/</span>
                    <span className="text-green-600">{item.lowPriority || 0}</span>
                  </td>
                  <td className="px-4 py-2 text-center hidden md:table-cell">
                    <span className={`${(item.daysWaiting || 0) > 3 ? "text-amber-600 font-medium" : "text-muted-foreground"}`}>{item.daysWaiting || 0}d</span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Link href={`/engineering/process-workspace`}>
                      <Button size="sm" variant="outline" className="h-7" data-testid={`btn-review-${item.productId}`}>Review</Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function QualityDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Quality control and inspection queue" badge="Quality" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="blue" title="Pending Inspections" value={String(pending.pendingInspections || 0)} icon={Search} href="/inspections" testId="card-qc-inspections" />
        <KpiCardAccented accent="red" alert={(pending.openNCRs || 0) > 5} title="Open NCRs" value={String(pending.openNCRs || 0)} icon={AlertCircle} href="/ncr" testId="card-qc-ncrs" />
        <KpiCardAccented accent="green" title="Pending Test Certs" value={String(pending.pendingTestCerts || 0)} icon={ClipboardCheck} href="/test-certificates" testId="card-qc-certs" />
        <KpiCardAccented accent="orange" title="Open Complaints" value={String(pending.openComplaints || 0)} icon={AlertTriangle} href="/customer-complaints" testId="card-qc-complaints" />
        <KpiCardAccented accent="amber" alert={(pending.apqpPendingApprovals || 0) > 0} title="Pending APQP Reviews" value={String(pending.apqpPendingApprovals || 0)} icon={ClipboardList} href="/engineering/process-workspace" testId="card-qc-apqp-pending" />
        <KpiCardAccented accent="red" alert={(pending.apqpOpenHighPriority || 0) > 3} title="Open PFMEA H-Priority" value={String(pending.apqpOpenHighPriority || 0)} icon={AlertCircle} href="/engineering/process-workspace" testId="card-qc-pfmea-high" />
      </div>
      <APQPReviewQueueCard />
      <DeptProcessPlanCard stageType="INSPECTION" deptLabel="Quality" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="QUALITY_MANAGER" />
        <Card data-testid="card-qc-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-qc-workspace" />
            <QuickActionItem label="Inspections" icon={Search} href="/inspections" testId="action-qc-inspections" />
            <QuickActionItem label="NCR Reports" icon={AlertCircle} href="/ncr" testId="action-qc-ncr" />
            <QuickActionItem label="Test Certificates" icon={ClipboardCheck} href="/test-certificates" testId="action-qc-certs" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetallurgyDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Chemistry, material grades, and heat number management" badge="Metallurgy" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="blue" title="Pending Chemistry Reviews" value={String(pending.pendingChemistryReview || 0)} icon={Beaker} href="/wms/heat-numbers" testId="card-met-chem" />
        <KpiCardAccented accent="amber" title="Heat Number Approvals" value={String(pending.pendingHeatApprovals || 0)} icon={Flame} href="/wms/heat-numbers" testId="card-met-heat" />
        <KpiCardAccented accent="red" alert={(pending.gradeComplianceIssues || 0) > 0} title="Grade Compliance Issues" value={String(pending.gradeComplianceIssues || 0)} icon={AlertTriangle} href="/grades" testId="card-met-compliance" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="METALLURGY" />
        <Card data-testid="card-met-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Material Grades" icon={Beaker} href="/grades" testId="action-met-grades" />
            <QuickActionItem label="Heat Numbers" icon={Flame} href="/wms/heat-numbers" testId="action-met-heat" />
            <QuickActionItem label="Products (Chemistry)" icon={Boxes} href="/products" testId="action-met-products" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function FinanceDashboard({ data, pending }: { data: PerformanceData; pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Financial management and compliance" badge="Finance" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="emerald" title="This Month Revenue" value={formatCurrency(data.kpis.currentMonthRevenue)} icon={IndianRupee} href="/invoices" testId="card-fin-revenue" />
        <KpiCardAccented accent="amber" title="Pending Invoices" value={String(pending.pendingInvoices || 0)} icon={FileText} href="/invoices" testId="card-fin-invoices" />
        <KpiCardAccented accent="blue" title="Pending Payments" value={String(pending.pendingPayments || 0)} icon={Receipt} href="/payables" testId="card-fin-payments" />
        <KpiCardAccented accent="red" alert={(pending.overdueReceivables || 0) > 0} title="Overdue Receivables" value={String(pending.overdueReceivables || 0)} icon={AlertTriangle} href="/receivables" testId="card-fin-overdue" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="FINANCE_MANAGER" />
        <Card data-testid="card-fin-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Journal Entries" icon={FileText} href="/journal-entries" testId="action-fin-journal" />
            <QuickActionItem label="Invoices" icon={IndianRupee} href="/invoices" testId="action-fin-invoices" />
            <QuickActionItem label="GST Returns" icon={Receipt} href="/gst-returns" testId="action-fin-gst" />
            <QuickActionItem label="Costing Rates" icon={Target} href="/settings/costing-rates" testId="action-fin-rates" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PFMEAMaintenancePanel() {
  const { data: pfmeaItems = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/apqp/summary"],
    select: (d: any) => {
      const items: any[] = [];
      if (d?.perProductStatus) {
        d.perProductStatus.forEach((p: any) => {
          if (p.openHighPriority > 0) {
            items.push({ productId: p.productId, partNumber: p.partNumber, stage: p.latestStage, openHighPriority: p.openHighPriority });
          }
        });
      }
      return items.slice(0, 5);
    },
  });
  if (isLoading || pfmeaItems.length === 0) return null;
  return (
    <Card data-testid="card-maint-pfmea">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 flex-wrap">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          PFMEA-Derived Maintenance Requirements
        </CardTitle>
        <Button size="sm" variant="outline" asChild>
          <a href="/engineering/process-workspace">View PFMEA</a>
        </Button>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-3">These are prevention controls from PFMEA that require maintenance action</p>
        <div className="space-y-1.5">
          {pfmeaItems.map((item: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-border">
              <div className="min-w-0">
                <p className="text-sm font-mono font-medium truncate">{item.partNumber}</p>
                <p className="text-xs text-muted-foreground">{item.stage || "Multiple stages"}</p>
              </div>
              <Badge variant="outline" className="text-red-600 dark:text-red-400 border-red-500/40 shrink-0">
                {item.openHighPriority} H-Priority
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MaintenanceDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  const pfmeaLinkedPM = pending.apqpOpenHighPriority || 0;
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Equipment maintenance and reliability" badge="Maintenance" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="red" alert={(pending.overduePMs || 0) > 0} title="Overdue PMs" value={String(pending.overduePMs || 0)} icon={Clock} href="/cmms/pm-checklists" testId="card-maint-pm" />
        <KpiCardAccented accent="amber" title="Open Work Orders" value={String(pending.openMaintenanceWO || 0)} icon={Wrench} href="/cmms/maintenance-orders" testId="card-maint-wo" />
        <KpiCardAccented accent="orange" alert={(pending.equipmentBreakdowns || 0) > 0} title="Equipment Breakdowns" value={String(pending.equipmentBreakdowns || 0)} icon={AlertCircle} testId="card-maint-breakdowns" />
        <KpiCardAccented accent="slate" title="Spare Parts Low" value={String(pending.sparesLowStock || 0)} icon={Package} href="/cmms/spare-parts" testId="card-maint-spares" />
        <KpiCardAccented accent="amber" alert={pfmeaLinkedPM > 0} title="PFMEA-Linked PM Tasks" value={String(pfmeaLinkedPM)} icon={ClipboardList} href="/engineering/process-workspace" testId="card-maint-pfmea-linked" />
        <KpiCardAccented accent="red" alert={pfmeaLinkedPM > 0} title="H-Priority PFMEA" value={String(pfmeaLinkedPM)} icon={AlertCircle} href="/engineering/process-workspace" testId="card-maint-pfmea-high" />
      </div>
      <PFMEAMaintenancePanel />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="MAINTENANCE_MANAGER" />
        <Card data-testid="card-maint-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Maintenance Orders" icon={Wrench} href="/cmms/maintenance-orders" testId="action-maint-wo" />
            <QuickActionItem label="Equipment" icon={Settings} href="/equipment" testId="action-maint-equip" />
            <QuickActionItem label="Spare Parts" icon={Package} href="/cmms/spare-parts" testId="action-maint-spares" />
            <QuickActionItem label="Die Repairs" icon={Hammer} href="/toolroom/repairs" testId="action-maint-repairs" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function APQPHealthSummaryCard() {
  const { data: summary, isLoading } = useQuery<any>({
    queryKey: ["/api/apqp/summary"],
  });
  if (isLoading) return (
    <Card data-testid="card-apqp-health">
      <CardContent className="flex items-center justify-center py-8">
        <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </CardContent>
    </Card>
  );
  const fullyApproved = summary?.fullyApproved ?? 0;
  const partial = summary?.partialDocs ?? 0;
  const noDocs = summary?.noDocs ?? 0;
  const total = (summary?.totalActive ?? 0);
  const highPriority = summary?.openHighPriority ?? 0;
  const avgCompleteness = summary?.avgCompleteness ?? 0;
  return (
    <Card data-testid="card-apqp-health">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 flex-wrap">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-blue-500" />
          APQP Documentation Health
        </CardTitle>
        <Button size="sm" variant="outline" asChild data-testid="btn-view-apqp-workspace">
          <a href="/engineering/process-workspace">View All</a>
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-md bg-emerald-50 dark:bg-emerald-950/30 p-3 text-center">
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{fullyApproved}</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5">Fully Approved</p>
          </div>
          <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 p-3 text-center">
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{partial}</p>
            <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">Partial Docs</p>
          </div>
          <div className={`rounded-md p-3 text-center ${noDocs > 0 ? "bg-red-50 dark:bg-red-950/30" : "bg-muted/30"}`}>
            <p className={`text-2xl font-bold ${noDocs > 0 ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}`}>{noDocs}</p>
            <p className={`text-xs mt-0.5 ${noDocs > 0 ? "text-red-600 dark:text-red-500" : "text-muted-foreground"}`}>No Docs</p>
          </div>
          <div className={`rounded-md p-3 text-center ${highPriority > 0 ? "bg-red-50 dark:bg-red-950/30" : "bg-muted/30"}`}>
            <p className={`text-2xl font-bold ${highPriority > 0 ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}`}>{highPriority}</p>
            <p className={`text-xs mt-0.5 ${highPriority > 0 ? "text-red-600 dark:text-red-500" : "text-muted-foreground"}`}>Open H-Priority</p>
          </div>
        </div>
        {total > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Overall APQP Completeness</span>
              <span>{avgCompleteness}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${avgCompleteness >= 80 ? "bg-emerald-500" : avgCompleteness >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                style={{ width: `${avgCompleteness}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{total} active products tracked</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminDashboard({ data, pending }: { data: PerformanceData; pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="System administration overview" badge="Admin" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Total Users" value={String(pending.totalUsers || 0)} icon={Users} href="/user-management" testId="card-adm-users" />
        <KpiCardAccented accent="violet" title="Active Integrations" value={String(pending.activeIntegrations || 0)} icon={Activity} href="/integration-hub" testId="card-adm-integrations" />
        <KpiCardAccented accent="green" title="Active Work Orders" value={String(data.kpis.activeWO)} icon={Factory} href="/mes/work-orders" testId="card-adm-wo" />
        <KpiCardAccented accent="emerald" title="Performance Score" value={String(data.performanceScore)} icon={Target} testId="card-adm-score" />
      </div>
      <RoutingQueueCard />
      <APQPHealthSummaryCard />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="ADMIN" />
        <Card data-testid="card-adm-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Process Workspace" icon={ClipboardList} href="/engineering/process-workspace" testId="action-adm-workspace" />
            <QuickActionItem label="User Management" icon={Users} href="/user-management" testId="action-adm-users" />
            <QuickActionItem label="Integration Hub" icon={Activity} href="/integration-hub" testId="action-adm-hub" />
            <QuickActionItem label="Analytics" icon={BarChart3} href="/analytics" testId="action-adm-analytics" />
            <QuickActionItem label="KPI Assignments" icon={Target} href="/kpi-assignments" testId="action-adm-kpi" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InspectorDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Your inspection queue" badge="Inspector" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Pending Inspections" value={String(pending.pendingInspections || 0)} icon={Search} href="/inspections" testId="card-insp-pending" />
        <KpiCardAccented accent="red" alert={(pending.openNCRs || 0) > 5} title="Open NCRs" value={String(pending.openNCRs || 0)} icon={AlertCircle} href="/ncr" testId="card-insp-ncr" />
        <KpiCardAccented accent="green" title="Pending Test Certs" value={String(pending.pendingTestCerts || 0)} icon={ClipboardCheck} href="/test-certificates" testId="card-insp-certs" />
        <KpiCardAccented accent="orange" title="Open Complaints" value={String(pending.openComplaints || 0)} icon={AlertTriangle} href="/customer-complaints" testId="card-insp-complaints" />
      </div>
      <DeptProcessPlanCard stageType="INSPECTION" deptLabel="Quality" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="INSPECTOR" />
        <Card data-testid="card-insp-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Inspections" icon={Search} href="/inspections" testId="action-insp-inspections" />
            <QuickActionItem label="Raise NCR" icon={AlertCircle} href="/ncr" testId="action-insp-ncr" />
            <QuickActionItem label="Test Certificates" icon={ClipboardCheck} href="/test-certificates" testId="action-insp-certs" />
            <QuickActionItem label="View Control Plan" icon={ClipboardCheck} href="/engineering/process-workspace" testId="action-insp-cp" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ControlPlanInstrumentsPanel() {
  const { data: instruments = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/apqp/control-plan-instruments"],
  });
  if (isLoading || instruments.length === 0) return null;
  return (
    <Card data-testid="card-metro-cp-instruments">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Gauge className="w-4 h-4 text-blue-500" />
          Measurement Devices — Control Plan Reference
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-3">Instruments referenced in approved Control Plans — ensure calibration is current</p>
        <div className="space-y-1.5">
          {instruments.slice(0, 8).map((inst: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-2 p-2.5 rounded-md border border-border" data-testid={`row-instrument-${i}`}>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{inst.measurementDevice}</p>
                <p className="text-xs text-muted-foreground">{inst.productCount} product{inst.productCount !== 1 ? "s" : ""} · {inst.stageTypes?.join(", ") ?? "—"}</p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <a href="/cmms/calibration">Calibration</a>
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MetrologyDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  const cpInstruments = 0;
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Dimensional inspection and calibration" badge="Metrology" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Pending Inspections" value={String(pending.pendingInspections || 0)} icon={Ruler} href="/inspections" testId="card-metro-insp" />
        <KpiCardAccented accent="red" alert={(pending.calibrationDue || 0) > 0} title="Calibration Due" value={String(pending.calibrationDue || 0)} icon={Gauge} href="/cmms/calibration" testId="card-metro-cal" />
        <KpiCardAccented accent="green" title="Pending Test Certs" value={String(pending.pendingTestCerts || 0)} icon={ClipboardCheck} href="/test-certificates" testId="card-metro-certs" />
        <KpiCardAccented accent="amber" title="My Pending Tasks" value={String(pending.myPendingTasks || 0)} icon={ClipboardList} href="/action-board" testId="card-metro-tasks" />
      </div>
      <ControlPlanInstrumentsPanel />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="METROLOGY" />
        <Card data-testid="card-metro-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Inspections" icon={Search} href="/inspections" testId="action-metro-insp" />
            <QuickActionItem label="Calibration" icon={Gauge} href="/cmms/calibration" testId="action-metro-cal" />
            <QuickActionItem label="Control Plan" icon={ClipboardCheck} href="/engineering/process-workspace" testId="action-metro-cp" />
            <QuickActionItem label="Products" icon={Boxes} href="/products" testId="action-metro-products" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MechanicalLabDashboard({ pending }: { pending: PendingWork }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Mechanical testing lab overview" badge="Mechanical Lab" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCardAccented accent="blue" title="Pending Mechanical Tests" value={String(pending.pendingMechTests || 0)} icon={FlaskConical} href="/inspections" testId="card-lab-tests" />
        <KpiCardAccented accent="green" title="Pending Test Certificates" value={String(pending.pendingTestCerts || 0)} icon={ClipboardCheck} href="/test-certificates" testId="card-lab-certs" />
        <KpiCardAccented accent="red" alert={(pending.calibrationDue || 0) > 0} title="Calibration Due" value={String(pending.calibrationDue || 0)} icon={Gauge} href="/cmms/calibration" testId="card-lab-cal" />
        <KpiCardAccented accent="amber" title="My Pending Tasks" value={String(pending.myPendingTasks || 0)} icon={ClipboardList} href="/action-board" testId="card-lab-tasks" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingTasksPanel role="MECHANICAL_LAB" />
        <Card data-testid="card-lab-actions">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <QuickActionItem label="Inspections" icon={Search} href="/inspections" testId="action-lab-insp" />
            <QuickActionItem label="Test Certificates" icon={ClipboardCheck} href="/test-certificates" testId="action-lab-certs" />
            <QuickActionItem label="Calibration" icon={Gauge} href="/cmms/calibration" testId="action-lab-cal" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ViewerDashboard({ data }: { data: PerformanceData }) {
  const greeting = getGreeting();
  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <PageHeader title={`${greeting}`} subtitle="Read-only system overview" badge="Viewer" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCardAccented accent="blue" title="Active Work Orders" value={String(data.kpis.activeWO)} icon={Factory} testId="card-view-wo" />
        <KpiCardAccented accent="emerald" title="Performance Score" value={String(data.performanceScore)} icon={Target} testId="card-view-score" />
        <KpiCardAccented accent="green" title="Fulfillment Rate" value={`${data.kpis.fulfillmentRate}%`} icon={Truck} testId="card-view-fulfillment" />
      </div>
    </div>
  );
}

function getRoleDashboard(
  roleName: string,
  data: PerformanceData,
  pw: PendingWork,
  department: string | null
) {
  switch (roleName) {
    case "ADMIN": return <AdminDashboard data={data} pending={pw} />;
    case "DIRECTOR": return <DirectorDashboard data={data} />;
    case "MARKETING": return <MarketingDashboard data={data} pending={pw} />;
    case "DESIGN": return <DesignDashboard pending={pw} />;
    case "TOOL_ROOM": return <ToolRoomDashboard pending={pw} />;
    case "PRODUCTION_MANAGER": return <ProductionDashboard data={data} pending={pw} department={department} />;
    case "SUPERVISOR": return <SupervisorDashboard data={data} pending={pw} department={department} />;
    case "OPERATOR": return <OperatorDashboard pending={pw} />;
    case "WAREHOUSE_MANAGER": return <WarehouseDashboard data={data} pending={pw} />;
    case "PURCHASE_MANAGER": return <PurchaseDashboard pending={pw} />;
    case "QUALITY_MANAGER": return <QualityDashboard pending={pw} />;
    case "METALLURGY": return <MetallurgyDashboard pending={pw} />;
    case "METROLOGY": return <MetrologyDashboard pending={pw} />;
    case "MECHANICAL_LAB": return <MechanicalLabDashboard pending={pw} />;
    case "INSPECTOR": return <InspectorDashboard pending={pw} />;
    case "FINANCE_MANAGER": return <FinanceDashboard data={data} pending={pw} />;
    case "MAINTENANCE_MANAGER": return <MaintenanceDashboard pending={pw} />;
    case "VIEWER": return <ViewerDashboard data={data} />;
    default: return null;
  }
}

function formatRoleLabel(role: string, department: string | null): string {
  const label = role
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
  if (department) {
    const deptLabel = DEPARTMENT_LABELS[department] || department;
    return `${label} - ${deptLabel}`;
  }
  return label;
}

export default function Dashboard() {
  const { role, department, roles, isMultiRole } = usePermissions();

  const { data, isLoading } = useQuery<PerformanceData>({
    queryKey: ["/api/dashboard/performance"],
    refetchInterval: 60000,
  });

  const { data: pending } = useQuery<PendingWork>({
    queryKey: ["/api/pending-work"],
    refetchInterval: 60000,
  });

  if (isLoading || !data) return <DashboardSkeleton />;

  const pw: PendingWork = pending || {};

  if (!isMultiRole) {
    const singleDash = getRoleDashboard(role, data, pw, department);
    return singleDash || <DirectorDashboard data={data} />;
  }

  const greeting = getGreeting();

  return (
    <div className="p-6 max-w-[1440px] space-y-6" data-testid="dashboard-combined">
      <PageHeader
        title={greeting}
        subtitle="Combined dashboard across all your roles"
        badge="Multi-Role"
      />

      {roles.map((r, index) => {
        const dashContent = getRoleDashboard(r.role, data, pw, r.department || null);
        if (!dashContent) return null;
        return (
          <div key={`${r.role}-${r.department || ''}-${index}`} data-testid={`dashboard-section-${r.role}`}>
            <div className="flex items-center gap-2 mb-3 mt-2">
              <div className="h-px flex-1 bg-border" />
              <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-400 border-amber-500/30">
                {formatRoleLabel(r.role, r.department || null)}
              </Badge>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="[&>div]:p-0 [&>div]:max-w-none [&>div>div:first-child]:hidden">
              {dashContent}
            </div>
          </div>
        );
      })}
    </div>
  );
}
