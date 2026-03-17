import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Package,
  Factory,
  Truck,
  CheckCircle2,
  FlaskConical,
  FileText,
  Calendar,
   Receipt,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";
import { usePortalAuth } from "@/hooks/use-portal-auth";
import { format } from "date-fns";
import type { HeatNumber, GoodsReceiptNote, InspectionRequest, TestCertificate } from "@shared/schema";

interface TraceabilityData {
  heatNumber: (HeatNumber & { supplierName?: string | null; gradeCode?: string | null; gradeName?: string | null }) | null;
  grn: (GoodsReceiptNote & { supplierName?: string | null }) | null;
  inspections: InspectionRequest[];
  testCertificates: Array<TestCertificate & { certificateNumber?: string; issueDate?: string; certificateType?: string | null }>;
  productionJobs: any[];
  dispatches: any[];
  invoices: any[];
}

export default function PortalTraceabilityPage() {
  const { portalUser, isLoading: authLoading, logout } = usePortalAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isFetching } = useQuery<TraceabilityData>({
    queryKey: ["/api/portal/traceability", searchQuery],
    enabled: !!portalUser && !!searchQuery,
  });

  const handleSearch = () => {
    if (searchTerm.trim()) {
      setSearchQuery(searchTerm.trim());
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

  const hasResults = data && data.heatNumber;

  return (
    <PortalLayout onLogout={logout} customerName={portalUser.name}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Material Traceability
          </h1>
          <p className="text-sm text-muted-foreground">
            Track materials from source to delivery using heat number
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Search className="h-5 w-5" />
              Heat Number Lookup
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 max-w-md">
              <div className="flex-1">
                <Label htmlFor="heatNumber" className="sr-only">
                  Heat Number
                </Label>
                <Input
                  id="heatNumber"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Enter heat number (e.g., HN-2024-001)"
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  data-testid="input-heat-number"
                />
              </div>
              <Button
                onClick={handleSearch}
                disabled={!searchTerm.trim() || isFetching}
                data-testid="button-search"
              >
                {isFetching ? (
                  "Searching..."
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {searchQuery && isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        )}

        {searchQuery && !isLoading && !hasResults && (
          <Card>
            <CardContent className="py-12 text-center">
              <FlaskConical className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">Heat Number Not Found</h3>
              <p className="text-sm text-muted-foreground">
                No records found for heat number: {searchQuery}
              </p>
            </CardContent>
          </Card>
        )}

        {hasResults && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-primary" />
                  Material Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <Label className="text-muted-foreground text-xs">Heat Number</Label>
                    <p className="font-medium" data-testid="text-heat-number">
                      {data.heatNumber?.heatNumber}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Material Grade</Label>
                    <p className="font-medium">
                      {data.heatNumber?.gradeCode || data.heatNumber?.gradeName || "-"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Supplier</Label>
                    <p className="font-medium">{data.heatNumber?.supplierName || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Status</Label>
                    <Badge
                      className={
                        data.heatNumber?.qcStatus === "APPROVED"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : data.heatNumber?.qcStatus === "REJECTED"
                          ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }
                    >
                      {data.heatNumber?.qcStatus || "PENDING"}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Supplier Heat</Label>
                    <p className="font-medium">{data.heatNumber?.supplierHeatNumber || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Received Weight</Label>
                    <p className="font-medium">
                      {data.heatNumber?.receivedWeight || "-"} kg
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Available Weight</Label>
                    <p className="font-medium">{data.heatNumber?.availableWeight || "-"} kg</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Available Bars</Label>
                    <p className="font-medium">{data.heatNumber?.availableBars ?? "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {data.grn && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-500" />
                    Receipt Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div>
                      <Label className="text-muted-foreground text-xs">GRN Number</Label>
                      <p className="font-medium">{data.grn.grnNumber}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Receipt Date</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {data.grn.grnDate
                          ? format(new Date(data.grn.grnDate), "MMM d, yyyy")
                          : "-"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Supplier</Label>
                      <p className="font-medium">{data.grn.supplierName || "-"}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">Status</Label>
                      <Badge
                        className={
                          data.grn.status === "ACCEPTED"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : data.grn.status === "REJECTED"
                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }
                      >
                        {data.grn.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {data.inspections && data.inspections.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    Quality Inspections
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.inspections.map((inspection, idx) => (
                      <div
                        key={inspection.id}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-background text-sm font-medium">
                            {idx + 1}
                          </div>
                        <div>
                            <p className="font-medium">{inspection.inspectionNumber}</p>
                            <p className="text-sm text-muted-foreground">
                              {inspection.inspectionType} •{" "}
                              {inspection.requestDate
                                ? format(new Date(inspection.requestDate), "MMM d, yyyy")
                                : "-"}
                            </p>
                          </div>
                        </div>
                        <Badge
                          className={
                            inspection.result === "PASS"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : inspection.result === "FAIL"
                              ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                          }
                        >
                          {inspection.result || inspection.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.testCertificates && data.testCertificates.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <FileText className="h-5 w-5 text-emerald-500" />
                    Test Certificates
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.testCertificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{cert.certificateNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {cert.certificateType} •{" "}
                            {cert.issueDate
                              ? format(new Date(cert.issueDate), "MMM d, yyyy")
                              : "-"}
                          </p>
                        </div>
                        <Badge variant="secondary">{cert.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.productionJobs && data.productionJobs.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <Factory className="h-5 w-5 text-orange-500" />
                    Production History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.productionJobs.map((job: any) => (
                      <div
                        key={job.id}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{job.jobCardNumber || job.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {job.productDescription || job.productId || "Production"} •{" "}
                            {job.plannedStartDate
                              ? format(new Date(job.plannedStartDate), "MMM d, yyyy")
                              : "-"}
                          </p>
                        </div>
                        <Badge variant="secondary">{job.status || "COMPLETED"}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.dispatches && data.dispatches.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <Truck className="h-5 w-5 text-teal-500" />
                    Dispatch Records
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.dispatches.map((dispatch: any) => (
                      <div
                        key={dispatch.id}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{dispatch.dnNumber || dispatch.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {dispatch.dispatchDate
                              ? format(new Date(dispatch.dispatchDate), "MMM d, yyyy")
                              : "-"}
                          </p>
                        </div>
                        <Badge variant="secondary">{dispatch.status || "DISPATCHED"}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {data.invoices && data.invoices.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-medium flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-violet-500" />
                    Invoice Records
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.invoices.map((invoice: any) => (
                      <div
                        key={invoice.id}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{invoice.invoiceNumber || invoice.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {invoice.invoiceDate
                              ? format(new Date(invoice.invoiceDate), "MMM d, yyyy")
                              : "-"}
                          </p>
                        </div>
                        <Badge variant="secondary">{invoice.status || "POSTED"}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
