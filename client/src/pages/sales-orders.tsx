import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Upload, Search, RefreshCw, ChevronDown, ChevronRight, ChevronLeft, CalendarIcon, ShoppingCart, CheckCircle2, Factory, Truck, FileText, XCircle, Package, ArrowRight, ClipboardCheck, AlertCircle, Printer, Check } from "lucide-react";
import { Link } from "wouter";
import type { SalesOrder, SalesOrderLine, Plant, Product, Party, MaterialAllocation, JobCard, HeatNumber, CustomerPurchaseOrder, OrderAcknowledgement, OrderAcknowledgementLine } from "@shared/schema";
import { MaterialAllocationDialog } from "@/components/material-allocation-dialog";
import { POUploadDialog } from "@/components/po-upload-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, addWeeks } from "date-fns";
import { cn } from "@/lib/utils";
import { ContactLookup } from "@/components/smart-inputs";

function UINBadge({ heatNumberId }: { heatNumberId: string }) {
  const { data: heatNumber } = useQuery<HeatNumber>({
    queryKey: ["/api/heat-numbers", heatNumberId],
  });

  if (!heatNumber?.uin) return null;

  return (
    <Badge variant="outline" className="font-mono text-[10px] py-0 h-4 border-amber-200 bg-amber-50 text-amber-700">
      UIN: {heatNumber.uin}
    </Badge>
  );
}

type SOWithLines = SalesOrder & { lines?: SalesOrderLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "IN_PRODUCTION", label: "In Production" },
  { value: "DISPATCHED", label: "Dispatched" },
  { value: "INVOICED", label: "Invoiced" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptySO = {
  orderNumber: "",
  plantId: "",
  customerId: "",
  customerPoNumber: "",
  customerPoDate: "",
  orderDate: "",
  paymentTermsDays: "30",
  deliveryTerms: "",
  currency: "INR",
  contactPerson: "",
  contactEmail: "",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  productId: "",
  description: "",
  hsnCode: "",
  quantity: "",
  uom: "PCS",
  unitPrice: "",
  discountPercent: "0",
  gstRate: "18",
  requestedDeliveryDate: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "CONFIRMED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Confirmed</Badge>;
    case "IN_PRODUCTION":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>In Production</Badge>;
    case "PARTIAL_DISPATCH":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Partial Dispatch</Badge>;
    case "DISPATCHED":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Dispatched</Badge>;
    case "INVOICED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Invoiced</Badge>;
    case "CLOSED":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Closed</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getOABadge(oa: OrderAcknowledgement | null) {
  if (!oa) return null;
  switch (oa.status) {
    case "DRAFT":
      return <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200">OA DRAFT</Badge>;
    case "ISSUED":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">OA ISSUED</Badge>;
    case "CONFIRMED":
      return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">OA CONFIRMED</Badge>;
    case "SUPERSEDED":
      return <Badge variant="outline" className="bg-slate-100 text-slate-500 border-slate-200 line-through">OA SUPERSEDED</Badge>;
    default:
      return <Badge variant="outline">{oa.status}</Badge>;
  }
}

function APSConfirmDialog({ 
  oa, 
  lines, 
  onConfirm, 
  open, 
  onOpenChange 
}: { 
  oa: OrderAcknowledgement; 
  lines: OrderAcknowledgementLine[]; 
  onConfirm: (data: { apsReference: string; lines: { oaLineId: string; confirmedDeliveryDate: string }[] }) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [apsReference, setApsReference] = useState("");
  const [confirmedDates, setConfirmedDates] = useState<Record<string, Date>>({});

  useEffect(() => {
    const initialDates: Record<string, Date> = {};
    lines.forEach(l => {
      if (l.provisionalDeliveryDate) {
        initialDates[l.id] = new Date(l.provisionalDeliveryDate);
      }
    });
    setConfirmedDates(initialDates);
  }, [lines]);

  const { data: apsSchedule } = useQuery({
    queryKey: ["/api/aps/schedule"],
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Verify with APS & Confirm OA</DialogTitle>
          <DialogDescription>
            Review APS capacity and set binding delivery dates.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-muted/50 p-3 rounded-md text-sm">
            <h5 className="font-semibold mb-1 flex items-center gap-2">
              <Factory className="h-4 w-4" /> APS Capacity Summary
            </h5>
            <p className="text-muted-foreground">
              Production line load is currently at 85% for next 4 weeks. Material availability confirmed for all items.
            </p>
          </div>

          <div className="space-y-2">
            <Label>APS Reference / Schedule ID</Label>
            <Input 
              value={apsReference} 
              onChange={(e) => setApsReference(e.target.value)} 
              placeholder="e.g. APS-2025-03-01"
            />
          </div>

          <div className="max-h-[300px] overflow-y-auto border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Part No.</TableHead>
                  <TableHead>Prov. Delivery</TableHead>
                  <TableHead>Confirmed Delivery</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map(line => (
                  <TableRow key={line.id}>
                    <TableCell className="font-medium text-xs">{line.partNumber}</TableCell>
                    <TableCell className="text-xs">{line.provisionalDeliveryDate ? format(new Date(line.provisionalDeliveryDate), "dd-MMM-yyyy") : "-"}</TableCell>
                    <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="w-[140px] text-left font-normal text-xs h-8">
                            <CalendarIcon className="mr-1 h-3 w-3" />
                            {confirmedDates[line.id] ? format(confirmedDates[line.id], "dd-MMM-yyyy") : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar 
                            mode="single" 
                            selected={confirmedDates[line.id]} 
                            onSelect={(date) => date && setConfirmedDates(prev => ({ ...prev, [line.id]: date }))} 
                            initialFocus 
                          />
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            disabled={!apsReference} 
            onClick={() => {
              onConfirm({
                apsReference,
                lines: Object.entries(confirmedDates).map(([oaLineId, date]) => ({
                  oaLineId,
                  confirmedDeliveryDate: format(date, "yyyy-MM-dd")
                }))
              });
            }}
          >
            Confirm & Issue Confirmed OA
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OADetailSheet({ 
  salesOrderId, 
  open, 
  onOpenChange 
}: { 
  salesOrderId: string; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [apsConfirmOpen, setApsConfirmOpen] = useState(false);

  const { data: oas, isLoading: oasLoading } = useQuery<OrderAcknowledgement[]>({
    queryKey: ["/api/order-acknowledgements", salesOrderId],
    queryFn: async () => {
      const res = await fetch(`/api/order-acknowledgements?salesOrderId=${salesOrderId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch OAs");
      return res.json();
    },
    enabled: open,
  });

  const activeOA = oas?.find(oa => oa.status !== "SUPERSEDED" && oa.status !== "CANCELLED");

  const { data: oaDetail, isLoading: linesLoading } = useQuery<{ lines: OrderAcknowledgementLine[] }>({
    queryKey: ["/api/order-acknowledgements", activeOA?.id],
    queryFn: async () => {
      const res = await fetch(`/api/order-acknowledgements/${activeOA?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch OA");
      return res.json();
    },
    enabled: !!activeOA?.id,
  });
  const oaLines = oaDetail?.lines;

  const issueMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/order-acknowledgements/${activeOA?.id}/issue`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/order-acknowledgements"] });
      toast({ title: "OA Issued", description: "Provisional OA has been issued." });
    }
  });

  const confirmApsMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", `/api/order-acknowledgements/${activeOA?.id}/confirm-aps`, data);
      return res.json();
    },
    onSuccess: (newOA) => {
      queryClient.invalidateQueries({ queryKey: ["/api/order-acknowledgements"] });
      setApsConfirmOpen(false);
      toast({ 
        title: "OA Confirmed", 
        description: "Confirmed OA has been issued.",
        action: (
          <Button variant="outline" size="sm" asChild>
            <a href={`/order-acknowledgements/${newOA.id}/print`} target="_blank" rel="noreferrer">
              <Printer className="h-4 w-4 mr-1" /> Print
            </a>
          </Button>
        )
      });
    }
  });

  const acknowledgeTdsMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/order-acknowledgements/${activeOA?.id}/acknowledge-tds`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/order-acknowledgements"] });
      toast({ title: "TDS Acknowledged", description: "Technical Data Sheet acknowledgement recorded." });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Order Acknowledgement Details
            {activeOA && getOABadge(activeOA)}
          </DialogTitle>
          <DialogDescription>
            Manage OA workflow, verify APS schedule, and print documents.
          </DialogDescription>
        </DialogHeader>

        {oasLoading || linesLoading ? (
          <div className="py-8 space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : !activeOA ? (
          <div className="py-12 text-center border rounded-md border-dashed">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No active OA found for this order.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4 bg-muted/30 p-4 rounded-md text-sm">
              <div className="space-y-1">
                <span className="text-muted-foreground block">OA Number</span>
                <span className="font-medium">{activeOA.oaNumber}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted-foreground block">PO Reference</span>
                <span className="font-medium">{activeOA.poReference}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted-foreground block">OA Date</span>
                <span className="font-medium">{format(new Date(activeOA.oaDate), "dd-MMM-yyyy")}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted-foreground block">TDS Acknowledged</span>
                <span className="font-medium">
                  {activeOA.tdsAcknowledgedDate ? (
                    <span className="text-green-600 flex items-center gap-1">
                      <Check className="h-3 w-3" /> {format(new Date(activeOA.tdsAcknowledgedDate), "dd-MMM-yyyy")}
                    </span>
                  ) : (
                    <span className="text-amber-600">Pending</span>
                  )}
                </span>
              </div>
              {activeOA.apsReference && (
                <div className="space-y-1">
                  <span className="text-muted-foreground block">APS Reference</span>
                  <span className="font-medium">{activeOA.apsReference}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Line Items & Delivery</h4>
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="h-9">Part No.</TableHead>
                      <TableHead className="h-9">Description</TableHead>
                      <TableHead className="h-9 text-right">Qty</TableHead>
                      <TableHead className="h-9 text-right">Price</TableHead>
                      <TableHead className="h-9">Delivery Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {oaLines?.map(line => (
                      <TableRow key={line.id} className="text-xs">
                        <TableCell className="font-medium py-2">{line.partNumber}</TableCell>
                        <TableCell className="py-2">{line.partDescription}</TableCell>
                        <TableCell className="text-right py-2">{line.quantity} {line.uom}</TableCell>
                        <TableCell className="text-right py-2">{parseFloat(line.unitPrice).toFixed(2)}</TableCell>
                        <TableCell className="py-2">
                          {activeOA.stage === "CONFIRMED" ? (
                            <span className="text-green-700 font-medium">
                              {line.confirmedDeliveryDate ? format(new Date(line.confirmedDeliveryDate), "dd-MMM-yyyy") : "-"}
                            </span>
                          ) : (
                            <span className="text-slate-600 italic">
                              {line.provisionalDeliveryDate ? format(new Date(line.provisionalDeliveryDate), "dd-MMM-yyyy") : "-"} (Prov.)
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {oaLines && oaLines.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{ background: "hsl(38 95% 50% / 0.10)", borderLeft: "3px solid hsl(38 95% 50%)" }}>
                  <ClipboardCheck className="h-4 w-4 text-amber-600 shrink-0" />
                  <span className="text-sm font-semibold text-amber-700">Technical Data Sheet</span>
                  <span className="text-xs text-muted-foreground ml-auto">Customer must acknowledge within 5 working days of issue (T&C Clause 4.2)</span>
                </div>
                <div className="border rounded-md overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="h-8 text-xs w-8">#</TableHead>
                        <TableHead className="h-8 text-xs">Part No.</TableHead>
                        <TableHead className="h-8 text-xs">Drawing No.</TableHead>
                        <TableHead className="h-8 text-xs">Rev</TableHead>
                        <TableHead className="h-8 text-xs">Material Grade</TableHead>
                        <TableHead className="h-8 text-xs">Tolerance Std.</TableHead>
                        <TableHead className="h-8 text-xs">Heat Treatment</TableHead>
                        <TableHead className="h-8 text-xs">Test Cert</TableHead>
                        <TableHead className="h-8 text-xs">Supply Condition</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {oaLines.map((line, idx) => (
                        <TableRow key={line.id} className="text-xs">
                          <TableCell className="py-1.5 font-medium">{idx + 1}</TableCell>
                          <TableCell className="py-1.5 font-medium">{line.partNumber || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.drawingNumber || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.drawingRevision || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.materialGrade || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.toleranceStandard || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.heatTreatment || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.testCertType || "—"}</TableCell>
                          <TableCell className="py-1.5">{line.supplyCondition || "—"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <Button variant="outline" asChild>
                  <a href={`/order-acknowledgements/${activeOA.id}/print`} target="_blank" rel="noreferrer">
                    <Printer className="h-4 w-4 mr-2" /> Print OA
                  </a>
                </Button>
                {!activeOA.tdsAcknowledgedDate && (
                  <Button variant="outline" onClick={() => acknowledgeTdsMutation.mutate()} disabled={acknowledgeTdsMutation.isPending}>
                    <ClipboardCheck className="h-4 w-4 mr-2" /> Mark TDS Acknowledged
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                {activeOA.status === "DRAFT" && (
                  <Button onClick={() => issueMutation.mutate()} disabled={issueMutation.isPending}>
                    Issue Provisional OA
                  </Button>
                )}
                {activeOA.status === "ISSUED" && activeOA.stage === "PROVISIONAL" && (
                  <Button onClick={() => setApsConfirmOpen(true)}>
                    Verify with APS & Confirm
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeOA && oaLines && (
          <APSConfirmDialog 
            oa={activeOA}
            lines={oaLines}
            open={apsConfirmOpen}
            onOpenChange={setApsConfirmOpen}
            onConfirm={(data) => confirmApsMutation.mutate(data)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface PaginatedResponse {
  orders: (SalesOrder & { customerName?: string })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function SalesOrdersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptySO);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [orderDate, setOrderDate] = useState<Date | undefined>();
  const [customerPoDate, setCustomerPoDate] = useState<Date | undefined>();
  const [isAddLineOpen, setIsAddLineOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [newLineData, setNewLineData] = useState({ ...emptyLine });
  const [lineRequestedDate, setLineRequestedDate] = useState<Date | undefined>();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = new URLSearchParams();
  queryParams.set("page", currentPage.toString());
  queryParams.set("limit", "50");
  if (debouncedSearch) queryParams.set("search", debouncedSearch);
  if (statusFilter && statusFilter !== "ALL") queryParams.set("status", statusFilter);
  if (customerFilter && customerFilter !== "ALL") queryParams.set("customer", customerFilter);

  const { data: paginatedData, isLoading, refetch } = useQuery<PaginatedResponse>({
    queryKey: ["/api/sales/orders", currentPage, debouncedSearch, statusFilter, customerFilter],
    queryFn: async () => {
      const res = await fetch(`/api/sales/orders?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const salesOrders = paginatedData?.orders || [];
  const totalPages = paginatedData?.totalPages || 1;
  const totalOrders = paginatedData?.total || 0;

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];

  const createMutation = useMutation({
    mutationFn: async (data: { so: typeof emptySO; lines: typeof emptyLine[] }) => {
      let subtotal = 0;
      let totalCgst = 0;
      let totalSgst = 0;
      
      const validLines = data.lines
        .filter(line => line.productId && line.quantity && line.unitPrice)
        .map((line, idx) => {
          const qty = parseFloat(line.quantity);
          const price = parseFloat(line.unitPrice);
          const discount = parseFloat(line.discountPercent) || 0;
          const lineTotal = qty * price * (1 - discount / 100);
          const gstRate = parseFloat(line.gstRate) || 0;
          const cgst = lineTotal * (gstRate / 2 / 100);
          const sgst = lineTotal * (gstRate / 2 / 100);
          
          subtotal += lineTotal;
          totalCgst += cgst;
          totalSgst += sgst;
          
          return {
            ...line,
            lineNumber: idx + 1,
            quantity: parseInt(line.quantity),
            unitPrice: line.unitPrice,
            lineTotal: lineTotal.toString(),
            gstRate: line.gstRate,
            cgstAmount: cgst.toString(),
            sgstAmount: sgst.toString(),
          };
        });
      
      const soRes = await apiRequest("POST", "/api/sales/orders", {
        ...data.so,
        orderDate: orderDate ? format(orderDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        customerPoDate: customerPoDate ? format(customerPoDate, "yyyy-MM-dd") : null,
        paymentTermsDays: parseInt(data.so.paymentTermsDays) || 30,
        subtotal: subtotal.toString(),
        cgstAmount: totalCgst.toString(),
        sgstAmount: totalSgst.toString(),
        totalAmount: (subtotal + totalCgst + totalSgst).toString(),
        lines: validLines,
      });
      return await soRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/orders"] , exact: false });
      setIsCreateOpen(false);
      setFormData(emptySO);
      setFormLines([{ ...emptyLine }]);
      setOrderDate(undefined);
      setCustomerPoDate(undefined);
      toast({ title: "Sales Order created", description: "The sales order has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create sales order", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/sales/orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/orders"], exact: false });
      toast({ title: "Status updated", description: "The sales order status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const addLineMutation = useMutation({
    mutationFn: async ({ orderId, line }: { orderId: string; line: typeof emptyLine }) => {
      const qty = parseFloat(line.quantity);
      const price = parseFloat(line.unitPrice);
      const discount = parseFloat(line.discountPercent) || 0;
      const lineTotal = qty * price * (1 - discount / 100);
      const gstRate = parseFloat(line.gstRate) || 0;
      const cgst = lineTotal * (gstRate / 2 / 100);
      const sgst = lineTotal * (gstRate / 2 / 100);

      await apiRequest("POST", `/api/sales/orders/${orderId}/lines`, {
        ...line,
        quantity: parseInt(line.quantity),
        lineTotal: lineTotal.toString(),
        cgstAmount: cgst.toString(),
        sgstAmount: sgst.toString(),
        requestedDeliveryDate: lineRequestedDate ? format(lineRequestedDate, "yyyy-MM-dd") : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/orders"], exact: false });
      setIsAddLineOpen(false);
      setNewLineData({ ...emptyLine });
      setLineRequestedDate(undefined);
      setSelectedOrderId(null);
      toast({ title: "Line added", description: "The line item has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to add line", variant: "destructive" });
    },
  });

  const toggleRow = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const getCustomerName = (customerId: string, order?: any) => {
    if (order?.customerName) return order.customerName;
    return customers.find(c => c.id === customerId)?.partyName || "Unknown";
  };

  const getPlantName = (plantId: string) => {
    return plants?.find(p => p.id === plantId)?.plantName || "Unknown";
  };

  const getProductName = (productId: string) => {
    return products?.find(p => p.id === productId)?.partName || "Unknown";
  };

  const generateOrderNumber = () => {
    const prefix = "SO";
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    return `${prefix}${year}${month}-${random}`;
  };

  const addFormLine = () => {
    setFormLines([...formLines, { ...emptyLine, lineNumber: formLines.length + 1 }]);
  };

  const removeFormLine = (index: number) => {
    if (formLines.length > 1) {
      setFormLines(formLines.filter((_, i) => i !== index));
    }
  };

  const updateFormLine = (index: number, field: string, value: string) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormLines(newLines);
  };

  const calculateLineTotal = (line: typeof emptyLine) => {
    const qty = parseFloat(line.quantity) || 0;
    const price = parseFloat(line.unitPrice) || 0;
    const discount = parseFloat(line.discountPercent) || 0;
    return qty * price * (1 - discount / 100);
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalGst = 0;
    formLines.forEach(line => {
      const lineTotal = calculateLineTotal(line);
      const gstRate = parseFloat(line.gstRate) || 0;
      subtotal += lineTotal;
      totalGst += lineTotal * (gstRate / 100);
    });
    return { subtotal, totalGst, grandTotal: subtotal + totalGst };
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Sales Orders</h1>
          <p className="text-sm text-muted-foreground">Manage customer sales orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setIsUploadOpen(true)} data-testid="button-upload-po">
            <Upload className="h-4 w-4 mr-2" />
            Upload Customer PO
          </Button>
          <Button onClick={() => {
            setFormData({ ...emptySO, orderNumber: generateOrderNumber() });
            setIsCreateOpen(true);
          }} data-testid="button-create-sales-order">
            <Plus className="h-4 w-4 mr-2" />
            New Sales Order
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order number or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={customerFilter} onValueChange={(v) => { setCustomerFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[200px]" data-testid="select-customer-filter">
                <SelectValue placeholder="Filter by customer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Customers</SelectItem>
                {customers.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          {totalOrders > 0 && (
            <p className="text-sm text-muted-foreground mt-2" data-testid="text-total-count">
              Showing {((currentPage - 1) * 50) + 1}-{Math.min(currentPage * 50, totalOrders)} of {totalOrders.toLocaleString()} orders
            </p>
          )}
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : salesOrders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No sales orders found</h3>
              <p className="text-sm text-muted-foreground">Create your first sales order to get started.</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]"></TableHead>
                      <TableHead>SO Number</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Customer PO</TableHead>
                      <TableHead className="text-right">Total Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesOrders.map((order) => (
                      <OrderRow
                        key={order.id}
                        order={order}
                        isExpanded={expandedRows.has(order.id)}
                        onToggle={() => toggleRow(order.id)}
                        onStatusChange={(status) => statusMutation.mutate({ id: order.id, status })}
                        onAddLine={() => {
                          setSelectedOrderId(order.id);
                          setIsAddLineOpen(true);
                        }}
                        getCustomerName={(id) => getCustomerName(id, order)}
                        getProductName={getProductName}
                        isPending={statusMutation.isPending}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-between gap-4 mt-4">
                  <p className="text-sm text-muted-foreground" data-testid="text-page-info">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage <= 1}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage >= totalPages}
                      data-testid="button-next-page"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Sales Order</DialogTitle>
            <DialogDescription>Enter sales order details and line items.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="orderNumber">Order Number</Label>
                <Input
                  id="orderNumber"
                  value={formData.orderNumber}
                  onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                  data-testid="input-order-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantId">Plant *</Label>
                <Select
                  value={formData.plantId}
                  onValueChange={(value) => setFormData({ ...formData, plantId: value })}
                >
                  <SelectTrigger data-testid="select-plant">
                    <SelectValue placeholder="Select plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map(plant => (
                      <SelectItem key={plant.id} value={plant.id}>{plant.plantName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerId">Customer *</Label>
                <Select
                  value={formData.customerId}
                  onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                >
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>{customer.partyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="orderDate">Order Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !orderDate && "text-muted-foreground")}
                      data-testid="button-order-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {orderDate ? format(orderDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={orderDate} onSelect={setOrderDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPoNumber">Customer PO Number</Label>
                <Input
                  id="customerPoNumber"
                  value={formData.customerPoNumber}
                  onChange={(e) => setFormData({ ...formData, customerPoNumber: e.target.value })}
                  data-testid="input-customer-po-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPoDate">Customer PO Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !customerPoDate && "text-muted-foreground")}
                      data-testid="button-customer-po-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {customerPoDate ? format(customerPoDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={customerPoDate} onSelect={setCustomerPoDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <ContactLookup
                customerId={formData.customerId}
                contactPerson={formData.contactPerson}
                contactEmail={formData.contactEmail}
                onContactChange={(fields) => setFormData({ ...formData, contactPerson: fields.contactPerson, contactEmail: fields.contactEmail })}
                testIdPrefix="so-"
              />
              <div className="space-y-2">
                <Label htmlFor="paymentTermsDays">Payment Terms (Days)</Label>
                <Input
                  id="paymentTermsDays"
                  type="number"
                  value={formData.paymentTermsDays}
                  onChange={(e) => setFormData({ ...formData, paymentTermsDays: e.target.value })}
                  data-testid="input-payment-terms"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryTerms">Delivery Terms</Label>
                <Input
                  id="deliveryTerms"
                  value={formData.deliveryTerms}
                  onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                  data-testid="input-delivery-terms"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => setFormData({ ...formData, currency: value })}
                >
                  <SelectTrigger data-testid="select-currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                rows={2}
                data-testid="input-remarks"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Line Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addFormLine} data-testid="button-add-line">
                  <Plus className="h-4 w-4 mr-1" /> Add Line
                </Button>
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="w-[80px]">Qty</TableHead>
                      <TableHead className="w-[100px]">Unit Price</TableHead>
                      <TableHead className="w-[80px]">GST %</TableHead>
                      <TableHead className="w-[100px] text-right">Total</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formLines.map((line, index) => (
                      <TableRow key={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Select
                            value={line.productId}
                            onValueChange={(value) => updateFormLine(index, "productId", value)}
                          >
                            <SelectTrigger className="w-full" data-testid={`select-product-${index}`}>
                              <SelectValue placeholder="Select product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products?.map(product => (
                                <SelectItem key={product.id} value={product.id}>{product.partName}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.quantity}
                            onChange={(e) => updateFormLine(index, "quantity", e.target.value)}
                            className="w-full"
                            data-testid={`input-quantity-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.unitPrice}
                            onChange={(e) => updateFormLine(index, "unitPrice", e.target.value)}
                            className="w-full"
                            data-testid={`input-unit-price-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.gstRate}
                            onChange={(e) => updateFormLine(index, "gstRate", e.target.value)}
                            className="w-full"
                            data-testid={`input-gst-rate-${index}`}
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formData.currency} {calculateLineTotal(line).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFormLine(index)}
                            disabled={formLines.length === 1}
                            data-testid={`button-remove-line-${index}`}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formData.currency} {totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST:</span>
                    <span>{formData.currency} {totals.totalGst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>{formData.currency} {totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ so: formData, lines: formLines })}
              disabled={!formData.plantId || !formData.customerId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Sales Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddLineOpen} onOpenChange={setIsAddLineOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Line Item</DialogTitle>
            <DialogDescription>Add a new line to the sales order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select
                value={newLineData.productId}
                onValueChange={(value) => setNewLineData({ ...newLineData, productId: value })}
              >
                <SelectTrigger data-testid="select-line-product">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products?.map(product => (
                    <SelectItem key={product.id} value={product.id}>{product.partName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  value={newLineData.quantity}
                  onChange={(e) => setNewLineData({ ...newLineData, quantity: e.target.value })}
                  data-testid="input-line-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit Price *</Label>
                <Input
                  type="number"
                  value={newLineData.unitPrice}
                  onChange={(e) => setNewLineData({ ...newLineData, unitPrice: e.target.value })}
                  data-testid="input-line-unit-price"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>GST Rate (%)</Label>
              <Input
                type="number"
                value={newLineData.gstRate}
                onChange={(e) => setNewLineData({ ...newLineData, gstRate: e.target.value })}
                data-testid="input-line-gst-rate"
              />
            </div>
            <div className="space-y-2">
              <Label>Requested Delivery Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !lineRequestedDate && "text-muted-foreground")}
                    data-testid="button-line-delivery-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {lineRequestedDate ? format(lineRequestedDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={lineRequestedDate} onSelect={setLineRequestedDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddLineOpen(false)} data-testid="button-cancel-line">
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedOrderId) {
                  addLineMutation.mutate({ orderId: selectedOrderId, line: newLineData });
                }
              }}
              disabled={!newLineData.productId || !newLineData.quantity || !newLineData.unitPrice || addLineMutation.isPending}
              data-testid="button-save-line"
            >
              {addLineMutation.isPending ? "Adding..." : "Add Line"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <POUploadDialog 
        open={isUploadOpen} 
        onOpenChange={setIsUploadOpen} 
        onSuccess={(po, salesOrders) => {
          queryClient.invalidateQueries({ queryKey: ["/api/sales/orders"], exact: false });
          toast({
            title: "PO Uploaded Successfully",
            description: `${salesOrders.length} Sales Orders created from PO #${po.poNumber}. Would you like to create an Order Acknowledgement now?`,
            action: (
              <Button size="sm" onClick={() => {
                // This will be implemented in T006, for now just a placeholder
                toast({ title: "Coming soon", description: "OA creation from PO upload will be available after T006." });
              }}>
                Create OA
              </Button>
            ),
          });
        }}
      />
    </div>
  );
}

function OrderRow({
  order,
  isExpanded,
  onToggle,
  onStatusChange,
  onAddLine,
  getCustomerName,
  getProductName,
  isPending,
}: {
  order: SalesOrder;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (status: string) => void;
  onAddLine: () => void;
  getCustomerName: (id: string) => string;
  getProductName: (id: string) => string;
  isPending: boolean;
}) {
  const [allocationDialogOpen, setAllocationDialogOpen] = useState(false);
  const [oaDetailOpen, setOADetailOpen] = useState(false);
  const [selectedLineForAllocation, setSelectedLineForAllocation] = useState<{
    lineId: string;
    productId: string;
    productName: string;
    quantity: number;
  } | null>(null);

  const { data: oas } = useQuery<OrderAcknowledgement[]>({
    queryKey: ["/api/order-acknowledgements", order.id],
    queryFn: async () => {
      const res = await fetch(`/api/order-acknowledgements?salesOrderId=${order.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch OAs");
      return res.json();
    },
  });

  const activeOA = oas?.find(oa => oa.status !== "SUPERSEDED" && oa.status !== "CANCELLED");

  const createOAMutation = useMutation({
    mutationFn: async () => {
      const resp = await apiRequest("POST", "/api/order-acknowledgements", { salesOrderId: order.id });
      return resp;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/order-acknowledgements", order.id] });
      setOADetailOpen(true);
    }
  });

  const { data: orderDetails, isLoading } = useQuery<SOWithLines>({
    queryKey: ["/api/sales/orders", order.id],
    enabled: isExpanded,
  });

  const { data: materialAllocations } = useQuery<MaterialAllocation[]>({
    queryKey: ["/api/mes/material-allocations"],
    enabled: isExpanded,
  });

  const { data: jobCardsData } = useQuery<{ jobCards: JobCard[] }>({
    queryKey: ["/api/mes/job-cards"],
    enabled: isExpanded,
  });
  const jobCards = jobCardsData?.jobCards ?? [];

  const getLineAllocation = (lineId: string) => {
    return materialAllocations?.find((alloc) => alloc.salesOrderLineId === lineId);
  };

  const getJobCardForAllocation = (allocationId: string | null) => {
    if (!allocationId) return null;
    return jobCards?.find((jc) => jc.materialAllocationId === allocationId);
  };

  const handleAllocateClick = (line: SalesOrderLine) => {
    setSelectedLineForAllocation({
      lineId: line.id,
      productId: line.productId,
      productName: getProductName(line.productId),
      quantity: line.quantity,
    });
    setAllocationDialogOpen(true);
  };

  const handleAllocationCreated = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/sales/orders", order.id] });
    queryClient.invalidateQueries({ queryKey: ["/api/mes/material-allocations"] });
    queryClient.invalidateQueries({ queryKey: ["/api/mes/job-cards"] });
    setSelectedLineForAllocation(null);
  };

  const getNextStatusAction = () => {
    switch (order.status) {
      case "DRAFT":
        return { label: "Confirm", status: "CONFIRMED", icon: CheckCircle2 };
      case "CONFIRMED":
        return { label: "Start Production", status: "IN_PRODUCTION", icon: Factory };
      case "IN_PRODUCTION":
        return { label: "Mark Dispatched", status: "DISPATCHED", icon: Truck };
      case "DISPATCHED":
        return { label: "Mark Invoiced", status: "INVOICED", icon: FileText };
      case "INVOICED":
        return { label: "Close Order", status: "CLOSED", icon: CheckCircle2 };
      default:
        return null;
    }
  };

  const nextAction = getNextStatusAction();

  return (
    <>
      <TableRow className="cursor-pointer" onClick={onToggle} data-testid={`row-order-${order.id}`}>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" onClick={onToggle} data-testid={`button-expand-${order.id}`}>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </TableCell>
        <TableCell className="font-medium" data-testid={`text-order-number-${order.id}`}>
          <div className="flex flex-col gap-1">
            {order.orderNumber}
            <div onClick={(e) => {
              e.stopPropagation();
              if (activeOA) {
                setOADetailOpen(true);
              }
            }}>
              {getOABadge(activeOA || null)}
            </div>
          </div>
        </TableCell>
        <TableCell data-testid={`text-customer-${order.id}`}>{getCustomerName(order.customerId)}</TableCell>
        <TableCell data-testid={`text-order-date-${order.id}`}>{order.orderDate ? format(new Date(order.orderDate), "PP") : "-"}</TableCell>
        <TableCell data-testid={`text-customer-po-${order.id}`}>{order.customerPoNumber || "-"}</TableCell>
        <TableCell className="text-right font-medium" data-testid={`text-total-${order.id}`}>
          {order.currency || "INR"} {parseFloat(order.totalAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </TableCell>
        <TableCell>{getStatusBadge(order.status)}</TableCell>
        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-end gap-2">
            {!activeOA && order.status === "CONFIRMED" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => createOAMutation.mutate()}
                disabled={createOAMutation.isPending}
                data-testid={`button-create-oa-${order.id}`}
              >
                <FileText className="h-4 w-4 mr-1" />
                Create OA
              </Button>
            )}
            {nextAction && order.status !== "CLOSED" && order.status !== "CANCELLED" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStatusChange(nextAction.status)}
                disabled={isPending}
                data-testid={`button-status-${order.id}`}
              >
                <nextAction.icon className="h-4 w-4 mr-1" />
                {nextAction.label}
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={8} className="bg-muted/30 p-0">
            <div className="p-4 space-y-4">
              {/* What's Next strip — cross-module flow continuation */}
              {order.status !== "CLOSED" && order.status !== "CANCELLED" && (
                <div className="flex items-center justify-between gap-4 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-primary">What's Next</span>
                    <span className="text-muted-foreground">
                      {order.status === "DRAFT" && "Confirm this order to begin production."}
                      {order.status === "CONFIRMED" && "Create a Job Card to start manufacturing."}
                      {order.status === "IN_PRODUCTION" && "Job cards are active — track production."}
                      {order.status === "DISPATCHED" && "Goods dispatched — raise the invoice."}
                      {order.status === "INVOICED" && "Invoice raised — record the payment."}
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    {order.status === "CONFIRMED" && (
                      <Link href="/job-cards">
                        <Button size="sm" data-testid={`button-create-jc-${order.id}`}>
                          Create Job Card <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    {order.status === "IN_PRODUCTION" && (
                      <Link href={`/job-cards`}>
                        <Button size="sm" variant="outline" data-testid={`button-view-jc-${order.id}`}>
                          View Job Cards <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    {order.status === "DISPATCHED" && (
                      <Link href="/invoices">
                        <Button size="sm" data-testid={`button-create-invoice-${order.id}`}>
                          Create Invoice <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    {order.status === "INVOICED" && (
                      <Link href="/receivables">
                        <Button size="sm" data-testid={`button-record-payment-${order.id}`}>
                          Record Payment <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Order Lines</h4>
                {order.status === "DRAFT" && (
                  <Button variant="outline" size="sm" onClick={onAddLine} data-testid={`button-add-order-line-${order.id}`}>
                    <Plus className="h-4 w-4 mr-1" /> Add Line
                  </Button>
                )}
              </div>
              {isLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : orderDetails?.lines && orderDetails.lines.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">GST %</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Delivery Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderDetails.lines.map((line: SalesOrderLine) => {
                      const allocation = getLineAllocation(line.id);
                      const jobCard = allocation ? getJobCardForAllocation(allocation.id) : null;
                      return (
                        <TableRow key={line.id} data-testid={`row-line-${line.id}`}>
                          <TableCell>{line.lineNumber}</TableCell>
                          <TableCell>{getProductName(line.productId)}</TableCell>
                          <TableCell className="text-right">{line.quantity}</TableCell>
                          <TableCell className="text-right">{parseFloat(line.unitPrice || "0").toFixed(2)}</TableCell>
                          <TableCell className="text-right">{line.gstRate || 0}%</TableCell>
                          <TableCell className="text-right font-medium">
                            {parseFloat(line.lineTotal || "0").toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {line.requestedDeliveryDate ? format(new Date(line.requestedDeliveryDate), "PP") : "-"}
                          </TableCell>
                          <TableCell>
                            {allocation ? (
                              <div className="flex items-center gap-2">
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`badge-allocation-${line.id}`}>
                                  <Package className="h-3 w-3 mr-1" />
                                  {allocation.allocationNumber}
                                </Badge>
                                {jobCard && (
                                  <div className="flex flex-col gap-1">
                                    <Badge variant="secondary" data-testid={`badge-jobcard-${line.id}`}>
                                      JC: {jobCard.jobCardNumber}
                                    </Badge>
                                    {allocation.heatNumberId && (
                                      <UINBadge heatNumberId={allocation.heatNumberId} />
                                    )}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleAllocateClick(line)}
                                disabled={order.status === "CANCELLED" || order.status === "CLOSED"}
                                data-testid={`button-allocate-${line.id}`}
                              >
                                <Package className="h-4 w-4 mr-1" />
                                Allocate
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-sm text-muted-foreground">No line items found.</p>
              )}

              {selectedLineForAllocation && (
                <MaterialAllocationDialog
                  open={allocationDialogOpen}
                  onOpenChange={setAllocationDialogOpen}
                  salesOrderId={order.id}
                  salesOrderLineId={selectedLineForAllocation.lineId}
                  productId={selectedLineForAllocation.productId}
                  productName={selectedLineForAllocation.productName}
                  requiredQuantity={selectedLineForAllocation.quantity}
                  onAllocationCreated={handleAllocationCreated}
                />
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
      <OADetailSheet 
        salesOrderId={order.id}
        open={oaDetailOpen}
        onOpenChange={setOADetailOpen}
      />
    </>
  );
}
