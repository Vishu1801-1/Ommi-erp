import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  ShoppingCart,
  Eye,
  Package,
  FileCheck2,
  Download,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";
import { usePortalAuth } from "@/hooks/use-portal-auth";
import { format } from "date-fns";
import type { SalesOrder, SalesOrderLine, TestCertificate } from "@shared/schema";

const statusBadge: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  CONFIRMED: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  IN_PRODUCTION: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  READY_TO_DISPATCH: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  SHIPPED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  COMPLETED: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

function formatCurrency(amount: string | number | null): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export default function PortalOrdersPage() {
  const [, setLocation] = useLocation();
  const { portalUser, isLoading: authLoading, logout } = usePortalAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const { data: orders, isLoading } = useQuery<SalesOrder[]>({
    queryKey: ["/api/portal/orders"],
    enabled: !!portalUser,
  });

  const { data: orderLines } = useQuery<SalesOrderLine[]>({
    queryKey: ["/api/sales-orders", selectedOrder?.id, "lines"],
    enabled: !!selectedOrder,
  });

  const { data: orderTCs } = useQuery<TestCertificate[]>({
    queryKey: ["/api/portal/test-certificates", { salesOrderId: selectedOrder?.id }],
    queryFn: async () => {
      const res = await fetch(`/api/portal/test-certificates?salesOrderId=${selectedOrder?.id}`);
      if (!res.ok) throw new Error("Failed to fetch TCs");
      return res.json();
    },
    enabled: !!selectedOrder?.id,
  });

  const handleDownloadTC = async (tcId: string) => {
    try {
      const res = await fetch(`/api/portal/test-certificates/${tcId}`);
      if (!res.ok) throw new Error("Failed to fetch TC");
      const data = await res.json();
      const printWindow = window.open("", "_blank");
      if (!printWindow) return;
      printWindow.document.write(`
        <html><head><title>TC ${data.tcNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          h1 { font-size: 18px; text-align: center; }
          h2 { font-size: 14px; margin-top: 20px; border-bottom: 1px solid #ccc; }
          table { border-collapse: collapse; width: 100%; margin-top: 10px; }
          th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; font-size: 12px; }
          th { background: #f5f5f5; }
          .header { text-align: center; margin-bottom: 20px; }
          .meta { display: flex; flex-wrap: wrap; gap: 20px; margin: 10px 0; }
          .meta-item { min-width: 150px; }
          .meta-item label { font-size: 10px; color: #666; display: block; }
          .meta-item span { font-size: 13px; font-weight: 500; }
          @media print { body { margin: 20px; } }
        </style></head><body>
        <div class="header">
          <h1>OMMI FORGE PVT. LTD.</h1>
          <p>TEST CERTIFICATE - EN 10204 Type ${data.en10204Type || '3.1'}</p>
          <p style="font-size:12px">Certificate No: ${data.tcNumber} | Date: ${data.tcDate || '-'}</p>
        </div>
        <div class="meta">
          <div class="meta-item"><label>Product</label><span>${data.productName || data.productId}</span></div>
          <div class="meta-item"><label>Heat Number</label><span>${data.heatNumber || data.heatNumberId}</span></div>
          <div class="meta-item"><label>Grade</label><span>${data.gradeCode || '-'}</span></div>
          <div class="meta-item"><label>Drawing</label><span>${data.drawingNumber || '-'}</span></div>
          <div class="meta-item"><label>Qty</label><span>${data.pieceCount || data.quantity || '-'} pcs</span></div>
          <div class="meta-item"><label>Weight</label><span>${data.weightKg || '-'} kg</span></div>
        </div>
        <h2>Chemical Composition (%)</h2>
        <table>
          <tr><th>Element</th><th>C</th><th>Mn</th><th>Si</th><th>S</th><th>P</th><th>Cr</th><th>Ni</th><th>Mo</th><th>Cu</th><th>V</th><th>Al</th></tr>
          <tr><td>Actual</td>
            <td>${data.chemC || '-'}</td><td>${data.chemMn || '-'}</td><td>${data.chemSi || '-'}</td>
            <td>${data.chemS || '-'}</td><td>${data.chemP || '-'}</td><td>${data.chemCr || '-'}</td>
            <td>${data.chemNi || '-'}</td><td>${data.chemMo || '-'}</td><td>${data.chemCu || '-'}</td>
            <td>${data.chemV || '-'}</td><td>${data.chemAl || '-'}</td>
          </tr>
        </table>
        <h2>Mechanical Properties</h2>
        <table>
          <tr><th>Property</th><th>Tensile (MPa)</th><th>Yield (MPa)</th><th>Elongation (%)</th><th>Hardness</th><th>Impact (J)</th></tr>
          <tr><td>Actual</td>
            <td>${data.mechTensile || '-'}</td><td>${data.mechYield || '-'}</td>
            <td>${data.mechElongation || '-'}</td><td>${data.mechHardness || '-'} ${data.mechHardnessUnit || ''}</td>
            <td>${data.mechImpactEnergy || '-'}</td>
          </tr>
        </table>
        <div style="margin-top:40px;text-align:right;">
          <p style="font-size:12px">Status: ${data.status}</p>
          <p style="font-size:12px">${data.inspectorName ? 'Inspector: ' + data.inspectorName : ''}</p>
        </div>
        </body></html>
      `);
      printWindow.document.close();
      printWindow.print();
    } catch (e) {
      console.error("TC download error:", e);
    }
  };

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

  const filteredOrders = orders?.filter(
    (order) =>
      order.soNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPoNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <PortalLayout onLogout={logout} customerName={portalUser.name}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            My Orders
          </h1>
          <p className="text-sm text-muted-foreground">
            View and track your sales orders
          </p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order # or PO #..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-medium">No orders found</h3>
                <p className="text-sm text-muted-foreground">
                  Your orders will appear here once placed.
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Your PO #</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Delivery Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                        <TableCell className="font-medium">{order.soNumber}</TableCell>
                        <TableCell>{order.customerPoNumber || "-"}</TableCell>
                        <TableCell>
                          {order.orderDate
                            ? format(new Date(order.orderDate), "MMM d, yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {order.deliveryDate
                            ? format(new Date(order.deliveryDate), "MMM d, yyyy")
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
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDetailsOpen(true);
                            }}
                            data-testid={`button-view-${order.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Order #</p>
                    <p className="font-medium">{selectedOrder.soNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Your PO #</p>
                    <p className="font-medium">{selectedOrder.customerPoNumber || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Order Date</p>
                    <p className="font-medium">
                      {selectedOrder.orderDate
                        ? format(new Date(selectedOrder.orderDate), "MMM d, yyyy")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Delivery Date</p>
                    <p className="font-medium">
                      {selectedOrder.deliveryDate
                        ? format(new Date(selectedOrder.deliveryDate), "MMM d, yyyy")
                        : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Badge className={statusBadge[selectedOrder.status || "PENDING"]}>
                    {selectedOrder.status?.replace(/_/g, " ")}
                  </Badge>
                  <p className="text-lg font-bold">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Order Lines
                  </h4>
                  {orderLines && orderLines.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Line</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Qty</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orderLines.map((line, idx) => (
                            <TableRow key={line.id}>
                              <TableCell>{idx + 1}</TableCell>
                              <TableCell className="font-medium">
                                {line.productId}
                              </TableCell>
                              <TableCell className="text-right">{line.quantity}</TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(line.unitPrice)}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(line.lineAmount)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No line items</p>
                  )}
                </div>

                <div>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4" />
                    Test Certificates
                  </h4>
                  {orderTCs && orderTCs.length > 0 ? (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>TC Number</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Heat Number</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orderTCs.map((tc) => (
                            <TableRow key={tc.id} data-testid={`row-portal-tc-${tc.id}`}>
                              <TableCell className="font-medium" data-testid={`text-portal-tc-number-${tc.id}`}>{tc.tcNumber}</TableCell>
                              <TableCell>{tc.tcDate ? format(new Date(tc.tcDate), "MMM d, yyyy") : "-"}</TableCell>
                              <TableCell>{tc.heatNumberId || "-"}</TableCell>
                              <TableCell>
                                <Badge variant={tc.status === "ISSUED" ? "default" : tc.status === "APPROVED" ? "secondary" : "outline"} data-testid={`badge-tc-status-${tc.id}`}>
                                  {tc.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                {(tc.status === "APPROVED" || tc.status === "ISSUED") && (
                                  <Button variant="outline" size="sm" onClick={() => handleDownloadTC(tc.id)} data-testid={`button-download-tc-${tc.id}`}>
                                    <Download className="w-4 h-4 mr-1" />
                                    Download
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No test certificates available for this order</p>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PortalLayout>
  );
}
