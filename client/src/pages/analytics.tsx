import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/kpi-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ShoppingCart,
  Activity,
  CheckCircle2,
  Truck,
  AlertTriangle,
  Factory,
  TrendingUp,
  TrendingDown,
  Wallet,
  Package,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

interface KPIData {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  productionEfficiency: string;
  qualityRate: string;
  onTimeDelivery: string;
  openNCRs: number;
  activeWorkOrders: number;
}

interface SalesSummary {
  month: string;
  orders: number;
  value: number;
}

interface OEEData {
  availability: string;
  performance: string;
  quality: string;
  oee: string;
}

interface NCRSummary {
  total: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
  byStatus: Record<string, number>;
}

interface ARAgingData {
  current: { count: number; amount: number };
  "1-30": { count: number; amount: number };
  "31-60": { count: number; amount: number };
  "61-90": { count: number; amount: number };
  "90+": { count: number; amount: number };
  totalOutstanding: number;
}

interface CustomerSales {
  customerId: string;
  name: string;
  orders: number;
  value: number;
}

const CHART_COLORS = [
  "hsl(30, 100%, 60%)",
  "hsl(142, 76%, 36%)",
  "hsl(220, 70%, 45%)",
  "hsl(280, 65%, 40%)",
  "hsl(340, 82%, 52%)",
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatMonth(monthStr: string): string {
  const [year, month] = monthStr.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export default function AnalyticsDashboard() {
  const { data: kpis, isLoading: kpisLoading } = useQuery<KPIData>({
    queryKey: ["/api/analytics/kpis"],
  });

  const { data: salesSummary, isLoading: salesLoading } = useQuery<SalesSummary[]>({
    queryKey: ["/api/analytics/sales/summary"],
  });

  const { data: oeeData, isLoading: oeeLoading } = useQuery<OEEData>({
    queryKey: ["/api/analytics/production/oee"],
  });

  const { data: ncrSummary, isLoading: ncrLoading } = useQuery<NCRSummary>({
    queryKey: ["/api/analytics/quality/ncr-summary"],
  });

  const { data: arAging, isLoading: arLoading } = useQuery<ARAgingData>({
    queryKey: ["/api/analytics/finance/ar-aging"],
  });

  const { data: customerSales, isLoading: customersLoading } = useQuery<CustomerSales[]>({
    queryKey: ["/api/analytics/sales/by-customer"],
  });

  const salesChartData = salesSummary?.slice(0, 6).reverse().map((item) => ({
    month: formatMonth(item.month),
    orders: item.orders,
    value: item.value / 100000,
  })) || [];

  const ncrCategoryData = ncrSummary?.byCategory
    ? Object.entries(ncrSummary.byCategory).map(([category, count]) => ({
        name: category.replace(/_/g, " "),
        value: count,
      }))
    : [];

  const oeeGaugeData = oeeData
    ? [
        { name: "Availability", value: parseFloat(oeeData.availability) },
        { name: "Performance", value: parseFloat(oeeData.performance) },
        { name: "Quality", value: parseFloat(oeeData.quality) },
      ]
    : [];

  const arAgingChartData = arAging
    ? [
        { name: "Current", amount: arAging.current.amount / 100000, count: arAging.current.count },
        { name: "1-30 days", amount: arAging["1-30"].amount / 100000, count: arAging["1-30"].count },
        { name: "31-60 days", amount: arAging["31-60"].amount / 100000, count: arAging["31-60"].count },
        { name: "61-90 days", amount: arAging["61-90"].amount / 100000, count: arAging["61-90"].count },
        { name: "90+ days", amount: arAging["90+"].amount / 100000, count: arAging["90+"].count },
      ]
    : [];

  const topCustomers = customerSales?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">
          Analytics Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Business intelligence and performance metrics
        </p>
      </div>

      {kpisLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            title="Total Orders"
            value={kpis?.totalOrders ?? 0}
            icon={ShoppingCart}
            trend={kpis?.totalOrders ? { value: 12, isPositive: true } : undefined}
            subtitle={`${kpis?.pendingOrders ?? 0} pending`}
            testId="kpi-total-orders"
          />
          <KPICard
            title="Production Efficiency"
            value={`${kpis?.productionEfficiency ?? 0}%`}
            icon={Activity}
            trend={
              parseFloat(kpis?.productionEfficiency ?? "0") > 80
                ? { value: 5, isPositive: true }
                : { value: 3, isPositive: false }
            }
            subtitle={`${kpis?.activeWorkOrders ?? 0} active work orders`}
            testId="kpi-production-efficiency"
          />
          <KPICard
            title="Quality Rate"
            value={`${kpis?.qualityRate ?? 0}%`}
            icon={CheckCircle2}
            trend={
              parseFloat(kpis?.qualityRate ?? "0") > 95
                ? { value: 2, isPositive: true }
                : { value: 1, isPositive: false }
            }
            subtitle={`${kpis?.openNCRs ?? 0} open NCRs`}
            testId="kpi-quality-rate"
          />
          <KPICard
            title="On-Time Delivery"
            value={`${kpis?.onTimeDelivery ?? 0}%`}
            icon={Truck}
            trend={
              parseFloat(kpis?.onTimeDelivery ?? "0") > 90
                ? { value: 8, isPositive: true }
                : { value: 4, isPositive: false }
            }
            subtitle={`${kpis?.completedOrders ?? 0} completed`}
            testId="kpi-ontime-delivery"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-chart-1" />
              Sales Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : salesChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={salesChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                  <YAxis className="text-xs fill-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number, name: string) => [
                      name === "value" ? `₹${value.toFixed(1)}L` : value,
                      name === "value" ? "Sales Value" : "Orders",
                    ]}
                  />
                  <Bar dataKey="value" fill="hsl(30, 100%, 60%)" radius={[4, 4, 0, 0]} name="value" />
                  <Line type="monotone" dataKey="orders" stroke="hsl(220, 70%, 45%)" strokeWidth={2} name="orders" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No sales data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Factory className="h-5 w-5 text-chart-2" />
              Production OEE
            </CardTitle>
          </CardHeader>
          <CardContent>
            {oeeLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : oeeData ? (
              <div className="flex items-center justify-around h-[250px]">
                <div className="text-center">
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        className="stroke-muted"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="hsl(30, 100%, 60%)"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(parseFloat(oeeData.oee) / 100) * 352} 352`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold" data-testid="oee-value">
                        {parseFloat(oeeData.oee).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Overall OEE</p>
                </div>
                <div className="space-y-4">
                  {oeeGaugeData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index] }}
                      />
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-lg font-bold">{item.value.toFixed(1)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No production data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-chart-3" />
              Top Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {customersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : topCustomers.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topCustomers.map((customer, index) => (
                    <TableRow key={customer.customerId} data-testid={`row-customer-${index}`}>
                      <TableCell className="font-medium truncate max-w-[150px]">
                        {customer.name}
                      </TableCell>
                      <TableCell className="text-right">{customer.orders}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(customer.value)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                No customer data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-chart-5" />
              Quality Issues (NCR)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ncrLoading ? (
              <Skeleton className="h-[200px] w-full" />
            ) : ncrCategoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={ncrCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    dataKey="value"
                    label={({ name, value }) => `${value}`}
                    labelLine={false}
                  >
                    {ncrCategoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mb-2 text-chart-2" />
                <span>No quality issues</span>
              </div>
            )}
            {ncrSummary && (
              <div className="flex items-center justify-center gap-4 mt-2">
                <Badge variant="secondary">Total: {ncrSummary.total}</Badge>
                {Object.entries(ncrSummary.byStatus || {}).map(([status, count]) => (
                  <Badge
                    key={status}
                    className={
                      status === "OPEN"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : status === "CLOSED"
                        ? "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                        : ""
                    }
                  >
                    {status}: {count}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Wallet className="h-5 w-5 text-chart-4" />
              AR Aging Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            {arLoading ? (
              <Skeleton className="h-[200px] w-full" />
            ) : arAgingChartData.length > 0 ? (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-2xl font-bold" data-testid="ar-total">
                    {formatCurrency(arAging?.totalOutstanding || 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Outstanding</p>
                </div>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={arAgingChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs fill-muted-foreground" />
                    <YAxis
                      type="category"
                      dataKey="name"
                      className="text-xs fill-muted-foreground"
                      width={70}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [`₹${value.toFixed(1)}L`, "Amount"]}
                    />
                    <Bar dataKey="amount" fill="hsl(280, 65%, 40%)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-muted-foreground">
                <CheckCircle2 className="h-8 w-8 mb-2 text-chart-2" />
                <span>No outstanding receivables</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
