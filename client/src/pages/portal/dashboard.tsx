import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  ShoppingCart,
  Truck,
  Receipt,
  MessageSquare,
  ArrowRight,
  Search,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";
import { KPICard } from "@/components/kpi-card";
import { usePortalAuth } from "@/hooks/use-portal-auth";
import { format } from "date-fns";
import type { SalesOrder, Invoice, CustomerComplaint } from "@shared/schema";

interface PortalDashboardData {
  orders: SalesOrder[];
  invoices: Invoice[];
  complaints: CustomerComplaint[];
  pendingDispatches: number;
}

const statusBadge: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  CONFIRMED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  IN_PRODUCTION: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  READY_TO_DISPATCH: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  SHIPPED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  COMPLETED: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

function formatCurrency(amount: string | number | null): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export default function PortalDashboardPage() {
  const [, setLocation] = useLocation();
  const { portalUser, isLoading: authLoading, logout } = usePortalAuth();

  const { data, isLoading } = useQuery<PortalDashboardData>({
    queryKey: ["/api/portal/dashboard"],
    enabled: !!portalUser,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-12 w-48" />
      </div>
    );
  }

  if (!portalUser) {
    return null;
  }

  const recentOrders = data?.orders?.slice(0, 5) || [];
  const totalOrderValue = data?.orders?.reduce(
    (sum, o) => sum + parseFloat(o.totalAmount || "0"),
    0
  ) || 0;

  return (
    <PortalLayout onLogout={logout} customerName={portalUser.name}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Welcome, {portalUser.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            View your orders, invoices, and manage complaints
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              title="My Orders"
              value={data?.orders?.length ?? 0}
              icon={ShoppingCart}
              subtitle={formatCurrency(totalOrderValue)}
              testId="kpi-orders"
            />
            <KPICard
              title="Pending Dispatches"
              value={data?.pendingDispatches ?? 0}
              icon={Truck}
              subtitle="Awaiting shipment"
              testId="kpi-dispatches"
            />
            <KPICard
              title="Invoices"
              value={data?.invoices?.length ?? 0}
              icon={Receipt}
              subtitle="View payment status"
              testId="kpi-invoices"
            />
            <KPICard
              title="Open Complaints"
              value={
                data?.complaints?.filter(
                  (c) => c.status === "OPEN" || c.status === "IN_PROGRESS"
                ).length ?? 0
              }
              icon={MessageSquare}
              subtitle="Being addressed"
              testId="kpi-complaints"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <CardTitle className="text-lg font-medium">Recent Orders</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={() => setLocation("/portal/orders")}
                data-testid="link-view-all-orders"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingCart className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p>No orders yet</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.map((order) => (
                      <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                        <TableCell className="font-medium">{order.soNumber}</TableCell>
                        <TableCell>
                          {order.orderDate
                            ? format(new Date(order.orderDate), "MMM d, yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusBadge[order.status || "PENDING"]}>
                            {order.status?.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(order.totalAmount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => setLocation("/portal/orders")}
                data-testid="link-orders"
              >
                <ShoppingCart className="h-4 w-4" />
                View All Orders
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => setLocation("/portal/invoices")}
                data-testid="link-invoices"
              >
                <Receipt className="h-4 w-4" />
                View Invoices
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => setLocation("/portal/complaints")}
                data-testid="link-complaints"
              >
                <MessageSquare className="h-4 w-4" />
                Submit Complaint
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3"
                onClick={() => setLocation("/portal/traceability")}
                data-testid="link-traceability"
              >
                <Search className="h-4 w-4" />
                Track Heat Number
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
