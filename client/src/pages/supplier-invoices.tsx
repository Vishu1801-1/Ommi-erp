import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Search, RefreshCw, CheckCircle2, AlertCircle, ArrowRight, AlertTriangle, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";
import { format, addDays } from "date-fns";
import { cn } from "@/lib/utils";
import type { Party, PurchaseOrder } from "@shared/schema";

interface Payable {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  supplierId: string;
  invoiceAmount: string;
  paidAmount: string;
  balanceAmount: string;
  matchStatus: string;
  status: string;
  dueDate: string;
  msmePaymentDeadline: string | null;
  tdsSection: string | null;
  tdsAmount: string | null;
  matchDetails: { lines: MatchLine[] } | null;
  overrideReason: string | null;
  overriddenBy: string | null;
  purchaseOrderId: string | null;
  grnId: string | null;
}

interface MatchLine {
  poLineId: string | null;
  grnLineId: string | null;
  description: string | null;
  poQty: number;
  grnQty: number;
  invoiceQty: number;
  poUnitPrice: number;
  invoiceUnitPrice: number;
  qtyVarianceVsGrn: number;
  qtyVarianceVsPo: number;
  priceVariancePct: number;
  lineStatus: string;
}

interface GrnLine {
  id: string;
  lineNumber: number;
  materialGradeId: string;
  description: string;
  acceptedQty: string;
  uom: string;
  unitRate: string;
  lineTotal: string;
}

interface InvoiceLine extends GrnLine {
  invoicedQty: string;
  invoicedPrice: string;
  lineTotal: string;
  gstRate: string;
}

export default function SupplierInvoicesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
  const [overridePayableId, setOverridePayableId] = useState<string | null>(null);
  const [overrideCode, setOverrideCode] = useState("");
  const [overrideRemarks, setOverrideRemarks] = useState("");

  const [selectedSupplierId, setSelectedSupplierId] = useState("");
  const [selectedPOId, setSelectedPOId] = useState("");
  const [selectedGRNId, setSelectedGRNId] = useState("");
  const [invoiceRef, setInvoiceRef] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [tdsSection, setTdsSection] = useState("194Q");
  const [lineItems, setLineItems] = useState<InvoiceLine[]>([]);

  const { toast } = useToast();

  const { data: payables, isLoading, refetch } = useQuery<Payable[]>({
    queryKey: ["/api/finance/payables"],
  });

  const { data: parties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });
  const { data: purchaseOrders } = useQuery<PurchaseOrder[]>({ queryKey: ["/api/purchase-orders"] });

  const suppliers = parties?.filter(p => p.isSupplier && p.isActive) || [];
  const selectedSupplier = parties?.find(p => p.id === selectedSupplierId);

  const supplierPOs = purchaseOrders?.filter(po => po.supplierId === selectedSupplierId) || [];

  const { data: grnList } = useQuery<any[]>({
    queryKey: [`/api/scm/grn?poId=${selectedPOId}`],
    enabled: !!selectedPOId,
  });

  const { data: grnDetail } = useQuery<any>({
    queryKey: [`/api/scm/grn/${selectedGRNId}`],
    enabled: !!selectedGRNId,
  });

  useEffect(() => {
    if (grnDetail?.lines && step === 2) {
      setLineItems(grnDetail.lines.map((l: any) => ({
        ...l,
        invoicedQty: l.acceptedQty,
        invoicedPrice: l.unitRate || "0",
        gstRate: "18",
        lineTotal: (parseFloat(l.acceptedQty) * parseFloat(l.unitRate || 0)).toFixed(2),
      })));
    }
  }, [grnDetail, step]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/supplier-invoices", data);
      return res.json();
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payables"] });
      setIsDrawerOpen(false);
      resetForm();
      const matchMsg = result?.matchStatus === "MATCHED"
        ? "Invoice matched and auto-approved."
        : `Invoice has ${result?.matchStatus?.replace("_", " ")?.toLowerCase()} — sent to review queue.`;
      toast({ title: "Invoice Registered", description: matchMsg });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const overrideMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("POST", `/api/scm/supplier-invoices/${id}/override`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payables"] });
      setOverrideDialogOpen(false);
      setOverridePayableId(null);
      setOverrideCode("");
      setOverrideRemarks("");
      toast({ title: "Override Approved", description: "Invoice has been approved with override." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setStep(1); setSelectedSupplierId(""); setSelectedPOId(""); setSelectedGRNId("");
    setInvoiceRef(""); setInvoiceDate(""); setTdsSection("194Q"); setLineItems([]);
  }

  const subtotal = lineItems.reduce((sum, l) => sum + parseFloat(l.invoicedQty) * parseFloat(l.invoicedPrice), 0);
  const gstTotal = lineItems.reduce((sum, l) => {
    const base = parseFloat(l.invoicedQty) * parseFloat(l.invoicedPrice);
    return sum + base * (parseFloat(l.gstRate || "18") / 100);
  }, 0);
  const tdsRate = tdsSection === "194C" ? 0.02 : 0.001;
  const tdsAmount = subtotal * tdsRate;
  const netPayable = subtotal + gstTotal - tdsAmount;
  const msmeDeadline = invoiceDate && selectedSupplier?.isMsme ? addDays(new Date(invoiceDate), 45) : null;

  const matchStatusConfig: Record<string, { color: string; label: string; icon: any }> = {
    MATCHED: { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", label: "3-Way Matched", icon: CheckCircle2 },
    PENDING: { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "Pending Match", icon: AlertCircle },
    QTY_MISMATCH: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", label: "Qty Mismatch", icon: AlertTriangle },
    PRICE_MISMATCH: { color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400", label: "Price Mismatch", icon: AlertTriangle },
    BOTH_MISMATCH: { color: "bg-red-200 text-red-900 dark:bg-red-900/40 dark:text-red-300", label: "Qty + Price Mismatch", icon: AlertTriangle },
  };

  function handleSubmit() {
    if (!selectedSupplierId || !invoiceRef || !invoiceDate) {
      toast({ title: "Validation Error", description: "Supplier, invoice ref, and date are required.", variant: "destructive" });
      return;
    }
    const dueDate = msmeDeadline ? msmeDeadline.toISOString() : addDays(new Date(invoiceDate), 30).toISOString();
    createMutation.mutate({
      payable: {
        supplierId: selectedSupplierId,
        invoiceNumber: invoiceRef,
        invoiceDate,
        dueDate,
        invoiceAmount: netPayable.toFixed(2),
        paidAmount: "0",
        balanceAmount: netPayable.toFixed(2),
        grnId: selectedGRNId || null,
        poId: selectedPOId || null,
        tdsSection,
        tdsRate: String(tdsRate * 100),
        tdsAmount: tdsAmount.toFixed(2),
        gstAmount: gstTotal.toFixed(2),
        netAmount: netPayable.toFixed(2),
        status: "OPEN",
        matchStatus: "PENDING",
      },
      lines: lineItems.map((l, idx) => ({
        lineNumber: idx + 1,
        materialGradeId: l.materialGradeId,
        description: l.description,
        invoicedQty: l.invoicedQty,
        invoicedPrice: l.invoicedPrice,
        acceptedQty: l.acceptedQty,
        poPrice: l.unitRate,
        gstRate: l.gstRate,
        uom: l.uom,
        lineTotal: (parseFloat(l.invoicedQty) * parseFloat(l.invoicedPrice)).toFixed(2),
      })),
    });
  }

  function handleOverrideSubmit() {
    if (!overridePayableId || !overrideCode) return;
    overrideMutation.mutate({
      id: overridePayableId,
      data: {
        overrideCode,
        remarks: overrideRemarks,
      },
    });
  }

  const filteredPayables = payables?.filter(p => {
    const supplier = suppliers.find(s => s.id === p.supplierId);
    const matchesSearch = p.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier?.partyName.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === "review") {
      return ["QTY_MISMATCH", "PRICE_MISMATCH", "BOTH_MISMATCH"].includes(p.matchStatus) && p.status !== "APPROVED";
    }
    if (activeTab === "matched") {
      return p.matchStatus === "MATCHED";
    }
    if (activeTab === "approved") {
      return p.status === "APPROVED";
    }
    return true;
  }) || [];

  const pendingCount = payables?.filter(p => p.matchStatus === "PENDING").length || 0;
  const mismatchCount = payables?.filter(p =>
    ["QTY_MISMATCH", "PRICE_MISMATCH", "BOTH_MISMATCH"].includes(p.matchStatus) && p.status !== "APPROVED"
  ).length || 0;
  const matchedCount = payables?.filter(p => p.matchStatus === "MATCHED").length || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Supplier Invoices — 3-Way Match</h1>
          <p className="text-muted-foreground">Register and match supplier invoices against PO and GRN</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />Refresh
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setIsDrawerOpen(true); }} data-testid="button-create-invoice">
            <Plus className="h-4 w-4 mr-2" />Register Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400" data-testid="stat-pending">{pendingCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Pending Match</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-mismatch">{mismatchCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Needs Review</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-matched">{matchedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Matched</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-3">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all" data-testid="tab-all">All Invoices</TabsTrigger>
                <TabsTrigger value="review" data-testid="tab-review" className="gap-1">
                  Needs Review
                  {mismatchCount > 0 && (
                    <Badge variant="destructive" className="text-[10px] ml-1">{mismatchCount}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="matched" data-testid="tab-matched">Matched</TabsTrigger>
                <TabsTrigger value="approved" data-testid="tab-approved">Approved</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by invoice number or supplier..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-invoices">
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Invoice #</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Match Status</TableHead>
                <TableHead>Payment Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filteredPayables.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No invoices found</TableCell></TableRow>
              ) : filteredPayables.map(p => {
                const mc = matchStatusConfig[p.matchStatus] || matchStatusConfig["PENDING"];
                const Icon = mc.icon;
                const isExpanded = expandedRow === p.id;
                const hasMismatch = ["QTY_MISMATCH", "PRICE_MISMATCH", "BOTH_MISMATCH"].includes(p.matchStatus);
                const hasMatchDetails = p.matchDetails?.lines && p.matchDetails.lines.length > 0;
                const isOverridden = p.overrideReason && p.status === "APPROVED" && hasMismatch;

                return (
                  <>
                    <TableRow key={p.id} data-testid={`row-invoice-${p.id}`} className={cn(isExpanded && "border-b-0")}>
                      <TableCell>
                        {hasMatchDetails && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setExpandedRow(isExpanded ? null : p.id)}
                            data-testid={`button-expand-${p.id}`}
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-sm">{p.invoiceNumber}</TableCell>
                      <TableCell>{suppliers.find(s => s.id === p.supplierId)?.partyName || "-"}</TableCell>
                      <TableCell>{p.invoiceDate ? format(new Date(p.invoiceDate), "dd-MMM-yyyy") : "-"}</TableCell>
                      <TableCell className="text-right font-mono">₹{parseFloat(p.invoiceAmount).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={cn("gap-1", mc.color)} data-testid={`badge-match-${p.id}`}>
                          <Icon className="h-3 w-3" />{mc.label}
                        </Badge>
                        {isOverridden && (
                          <Badge variant="outline" className="ml-1 gap-1 text-[10px]" data-testid={`badge-overridden-${p.id}`}>
                            <ShieldCheck className="h-3 w-3" />Overridden
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.status === "PAID" ? "secondary" : p.status === "APPROVED" ? "default" : "outline"} data-testid={`badge-status-${p.id}`}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {hasMismatch && p.status !== "APPROVED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setOverridePayableId(p.id);
                              setOverrideCode("");
                              setOverrideRemarks("");
                              setOverrideDialogOpen(true);
                            }}
                            data-testid={`button-override-${p.id}`}
                          >
                            <ShieldCheck className="h-3 w-3 mr-1" />Override
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                    {isExpanded && hasMatchDetails && (
                      <TableRow key={`${p.id}-details`}>
                        <TableCell colSpan={8} className="bg-muted/30 p-0">
                          <div className="p-4">
                            <p className="text-sm font-medium mb-2">Match Details — Per-Line Breakdown</p>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Item</TableHead>
                                  <TableHead className="text-right">PO Qty</TableHead>
                                  <TableHead className="text-right">GRN Qty</TableHead>
                                  <TableHead className="text-right">Invoice Qty</TableHead>
                                  <TableHead className="text-right">PO Price</TableHead>
                                  <TableHead className="text-right">Invoice Price</TableHead>
                                  <TableHead className="text-right">Price Var %</TableHead>
                                  <TableHead>Status</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {p.matchDetails!.lines.map((line, idx) => {
                                  const lineMc = matchStatusConfig[line.lineStatus] || matchStatusConfig["PENDING"];
                                  return (
                                    <TableRow key={idx} data-testid={`row-match-line-${p.id}-${idx}`}>
                                      <TableCell className="text-sm">{line.description || `Line ${idx + 1}`}</TableCell>
                                      <TableCell className="text-right font-mono text-sm">{line.poQty}</TableCell>
                                      <TableCell className="text-right font-mono text-sm">{line.grnQty}</TableCell>
                                      <TableCell className={cn("text-right font-mono text-sm", (line.qtyVarianceVsGrn !== 0 || line.qtyVarianceVsPo !== 0) && "text-red-600 dark:text-red-400 font-semibold")}>
                                        {line.invoiceQty}
                                        {line.qtyVarianceVsGrn !== 0 && <span className="text-[10px] ml-1">(GRN: {line.qtyVarianceVsGrn > 0 ? "+" : ""}{line.qtyVarianceVsGrn})</span>}
                                        {line.qtyVarianceVsPo !== 0 && <span className="text-[10px] ml-1">(PO: {line.qtyVarianceVsPo > 0 ? "+" : ""}{line.qtyVarianceVsPo})</span>}
                                      </TableCell>
                                      <TableCell className="text-right font-mono text-sm">₹{line.poUnitPrice.toLocaleString()}</TableCell>
                                      <TableCell className={cn("text-right font-mono text-sm", Math.abs(line.priceVariancePct) > 2 && "text-orange-600 dark:text-orange-400 font-semibold")}>
                                        ₹{line.invoiceUnitPrice.toLocaleString()}
                                      </TableCell>
                                      <TableCell className={cn("text-right font-mono text-sm", Math.abs(line.priceVariancePct) > 2 && "text-orange-600 dark:text-orange-400 font-semibold")}>
                                        {line.priceVariancePct > 0 ? "+" : ""}{line.priceVariancePct}%
                                      </TableCell>
                                      <TableCell>
                                        <Badge className={cn("text-[10px]", lineMc.color)}>{lineMc.label}</Badge>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={overrideDialogOpen} onOpenChange={setOverrideDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle data-testid="text-override-title">Approve with Override</DialogTitle>
            <DialogDescription>
              Override the match mismatch and approve this invoice for payment.
              The GR/IR clearing journal will be posted upon approval.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Override Reason</Label>
              <Select value={overrideCode} onValueChange={setOverrideCode} data-testid="select-override-code">
                <SelectTrigger><SelectValue placeholder="Select reason" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRICE_APPROVED_BY_MANAGEMENT">Price Approved by Management</SelectItem>
                  <SelectItem value="SHORTAGE_ACCEPTED">Shortage Accepted</SelectItem>
                  <SelectItem value="DUPLICATE_GRN">Duplicate GRN</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={overrideRemarks}
                onChange={e => setOverrideRemarks(e.target.value)}
                placeholder="Enter additional remarks..."
                data-testid="input-override-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverrideDialogOpen(false)} data-testid="button-override-cancel">Cancel</Button>
            <Button
              onClick={handleOverrideSubmit}
              disabled={!overrideCode || overrideMutation.isPending}
              data-testid="button-override-confirm"
            >
              {overrideMutation.isPending ? "Approving..." : "Approve Override"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Register Supplier Invoice</SheetTitle>
            <SheetDescription>
              <div className="flex items-center gap-2 mt-1">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className={cn("flex items-center gap-1", s < step ? "text-primary" : s === step ? "text-foreground font-semibold" : "text-muted-foreground")}>
                    <div className={cn("h-5 w-5 rounded-full text-[10px] flex items-center justify-center", s <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{s}</div>
                    <span className="text-xs">{["Details", "Lines", "Tax", "Payment"][s - 1]}</span>
                    {s < 4 && <ArrowRight className="h-3 w-3 ml-1" />}
                  </div>
                ))}
              </div>
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
            {step === 1 && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Supplier <span className="text-destructive">*</span></Label>
                  <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId} data-testid="select-supplier">
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map(s => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.partyName}
                          {s.isMsme && <Badge className="ml-2 text-[10px] bg-blue-100 text-blue-700">MSME</Badge>}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Linked Purchase Order</Label>
                  <Select value={selectedPOId} onValueChange={setSelectedPOId} data-testid="select-po">
                    <SelectTrigger><SelectValue placeholder="Select PO (optional)" /></SelectTrigger>
                    <SelectContent>
                      {supplierPOs.map(po => (
                        <SelectItem key={po.id} value={po.id}>{po.poNumber}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedPOId && grnList && (
                  <div className="space-y-2">
                    <Label>Goods Receipt Note</Label>
                    <Select value={selectedGRNId} onValueChange={setSelectedGRNId} data-testid="select-grn">
                      <SelectTrigger><SelectValue placeholder="Select GRN" /></SelectTrigger>
                      <SelectContent>
                        {grnList.map((g: any) => (
                          <SelectItem key={g.id} value={g.id}>{g.grnNumber}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Invoice Reference <span className="text-destructive">*</span></Label>
                    <Input value={invoiceRef} onChange={e => setInvoiceRef(e.target.value)} placeholder="INV-2025-001" data-testid="input-invoice-ref" />
                  </div>
                  <div className="space-y-2">
                    <Label>Invoice Date <span className="text-destructive">*</span></Label>
                    <Input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} data-testid="input-invoice-date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>TDS Section</Label>
                  <Select value={tdsSection} onValueChange={setTdsSection} data-testid="select-tds-section">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="194C">194C — Contract (2%)</SelectItem>
                      <SelectItem value="194Q">194Q — Purchase (0.1%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">Review and edit invoice quantities and prices. Mismatches will be flagged.</p>
                {lineItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {selectedGRNId ? "Loading GRN lines..." : "No GRN selected. Add line items manually below."}
                    <Button size="sm" variant="outline" className="mt-2 block mx-auto" onClick={() => {
                      setLineItems([{ id: "", lineNumber: 1, materialGradeId: "", description: "", acceptedQty: "0", uom: "KG", unitRate: "0", invoicedQty: "0", invoicedPrice: "0", gstRate: "18", lineTotal: "0" }]);
                    }} data-testid="button-add-line">Add Line</Button>
                  </div>
                ) : (
                  <div className="border rounded-md overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>GRN Qty</TableHead>
                          <TableHead>Invoice Qty</TableHead>
                          <TableHead>GRN Price</TableHead>
                          <TableHead>Invoice Price</TableHead>
                          <TableHead>GST%</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineItems.map((line, idx) => {
                          const qtyDiff = Math.abs(parseFloat(line.invoicedQty) - parseFloat(line.acceptedQty)) > 0.01;
                          const priceDiff = Math.abs(parseFloat(line.invoicedPrice) - parseFloat(line.unitRate)) / (parseFloat(line.unitRate) || 1) > 0.02;
                          return (
                            <TableRow key={idx}>
                              <TableCell className="text-sm">{line.description || `Line ${line.lineNumber}`}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">{line.acceptedQty} {line.uom}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Input className="h-8 w-20" type="number" value={line.invoicedQty}
                                    onChange={e => setLineItems(prev => prev.map((l, i) => i === idx ? { ...l, invoicedQty: e.target.value } : l))}
                                    data-testid={`input-invoice-qty-${idx}`} />
                                  {qtyDiff && <Badge className="text-[9px] bg-amber-100 text-amber-700">DIFF</Badge>}
                                </div>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">₹{parseFloat(line.unitRate).toLocaleString()}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <Input className="h-8 w-24" type="number" value={line.invoicedPrice}
                                    onChange={e => setLineItems(prev => prev.map((l, i) => i === idx ? { ...l, invoicedPrice: e.target.value } : l))}
                                    data-testid={`input-invoice-price-${idx}`} />
                                  {priceDiff && <Badge className="text-[9px] bg-amber-100 text-amber-700">DIFF</Badge>}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Select value={line.gstRate} onValueChange={v => setLineItems(prev => prev.map((l, i) => i === idx ? { ...l, gstRate: v } : l))}>
                                  <SelectTrigger className="h-8 w-16"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {["0", "5", "12", "18", "28"].map(r => <SelectItem key={r} value={r}>{r}%</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 py-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Tax Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm"><span>Sub-total</span><span className="font-mono">₹{subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                    <div className="flex justify-between text-sm"><span>GST</span><span className="font-mono">₹{gstTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                    <div className="flex justify-between text-sm text-amber-700 dark:text-amber-400"><span>TDS ({tdsSection} @ {(tdsRate * 100).toFixed(1)}%)</span><span className="font-mono">-₹{tdsAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                    <div className="flex justify-between font-bold border-t pt-2"><span>Net Payable</span><span className="font-mono text-primary">₹{netPayable.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                  </CardContent>
                </Card>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 py-4">
                {selectedSupplier?.isMsme ? (
                  <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/10">
                    <CardContent className="pt-4 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-100 text-blue-700">{selectedSupplier.msmeCategory || "MSME"}</Badge>
                        <span className="font-medium text-sm">MSME Vendor — 45-day payment rule applies</span>
                      </div>
                      {msmeDeadline && (
                        <p className="text-sm">Payment deadline: <span className="font-semibold text-blue-700 dark:text-blue-400">{format(msmeDeadline, "dd-MMM-yyyy")}</span></p>
                      )}
                      <p className="text-xs text-muted-foreground">Interest at 1.5x bank rate ({(19.5).toFixed(1)}%) applies after breach.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Non-MSME vendor — standard payment terms apply.</p>
                    </CardContent>
                  </Card>
                )}
                <Card>
                  <CardContent className="pt-4 space-y-2">
                    <div className="flex justify-between text-sm"><span>Invoice #</span><span className="font-mono">{invoiceRef}</span></div>
                    <div className="flex justify-between text-sm"><span>Net Payable</span><span className="font-mono font-bold">₹{netPayable.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span></div>
                    <div className="flex justify-between text-sm"><span>TDS</span><span className="font-mono text-amber-700 dark:text-amber-400">-₹{tdsAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between text-sm"><span>TDS Section</span><span>{tdsSection}</span></div>
                  </CardContent>
                </Card>
              </div>
            )}
          </ScrollArea>
          <SheetFooter className="flex-row gap-2">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(s => s - 1)} data-testid="button-prev">Back</Button>
            )}
            {step < 4 ? (
              <Button onClick={() => setStep(s => s + 1)} data-testid="button-next">Next</Button>
            ) : (
              <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-submit-invoice">
                {createMutation.isPending ? "Registering..." : "Register Invoice"}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
