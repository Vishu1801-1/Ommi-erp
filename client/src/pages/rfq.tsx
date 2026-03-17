import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Search, RefreshCw, Pencil, Trash2, ArrowRight, Send, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import type { Plant, Party, MaterialGrade } from "@shared/schema";

interface RFQHeader {
  id: string;
  rfqNumber: string;
  plantId: string;
  rfqDate: string;
  responseDeadline: string;
  materialCategory: string;
  status: "DRAFT" | "SENT" | "RECEIVING" | "CLOSED";
  remarks: string | null;
}

interface RfqLine {
  lineNumber: number;
  materialGradeId: string;
  description: string;
  quantity: string;
  uom: string;
  targetPrice: string;
  requiredDeliveryDate: string;
}

interface AvlSupplier {
  id: string;
  supplierId: string;
  qualificationStatus: string;
}

const materialCategories = [
  "RAW_MATERIAL", "CONSUMABLE", "TOOLING", "SPARE_PART", "SERVICE", "SUBCONTRACT",
];

const uomOptions = ["KG", "MT", "PCS", "NOS", "LTR", "SET"];

function emptyLine(n: number): RfqLine {
  return { lineNumber: n, materialGradeId: "", description: "", quantity: "", uom: "KG", targetPrice: "", requiredDeliveryDate: "" };
}

export default function RFQPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState<RFQHeader | null>(null);

  // Form state
  const [plantId, setPlantId] = useState("");
  const [materialCategory, setMaterialCategory] = useState("");
  const [responseDeadline, setResponseDeadline] = useState("");
  const [remarks, setRemarks] = useState("");
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const [rfqLines, setRfqLines] = useState<RfqLine[]>([emptyLine(1)]);

  // Enter quotation state
  const [isQuotationOpen, setIsQuotationOpen] = useState(false);
  const [quotationRfq, setQuotationRfq] = useState<RFQHeader | null>(null);
  const [quoteSupplierId, setQuoteSupplierId] = useState("");
  const [quoteRef, setQuoteRef] = useState("");
  const [quoteValidityDate, setQuoteValidityDate] = useState("");
  const [quoteDeliveryDays, setQuoteDeliveryDays] = useState("");
  const [quotePaymentDays, setQuotePaymentDays] = useState("30");
  const [quoteLinePrices, setQuoteLinePrices] = useState<Record<number, string>>({});

  const { toast } = useToast();

  const { data: rfqs, isLoading, refetch } = useQuery<RFQHeader[]>({
    queryKey: ["/api/scm/rfq"],
  });

  const { data: plants } = useQuery<Plant[]>({ queryKey: ["/api/plants"] });
  const { data: allParties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });
  const { data: materialGrades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: avlRecords } = useQuery<AvlSupplier[]>({ queryKey: ["/api/scm/avl"] });

  const suppliers = allParties?.filter(p => p.isSupplier && p.isActive) || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/rfq", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/rfq"] });
      setIsDrawerOpen(false);
      resetForm();
      toast({ title: "RFQ Created", description: "Request for Quotation has been created." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/scm/rfq/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/rfq"] });
      toast({ title: "Status Updated" });
    },
  });

  const quotationMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/vendor-quotations", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/rfq"] });
      setIsQuotationOpen(false);
      toast({ title: "Quotation Saved", description: "Vendor quotation has been recorded." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setPlantId(""); setMaterialCategory(""); setResponseDeadline(""); setRemarks("");
    setSelectedSuppliers([]); setRfqLines([emptyLine(1)]); setSelectedRFQ(null);
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      DRAFT: "bg-muted text-muted-foreground",
      SENT: "bg-blue-100 text-blue-800",
      RECEIVING: "bg-amber-100 text-amber-800",
      CLOSED: "bg-green-100 text-green-800",
    };
    return <Badge className={map[status] || ""}>{status}</Badge>;
  };

  const getAvlStatus = (supplierId: string) => {
    const avl = avlRecords?.find(a => a.supplierId === supplierId);
    if (!avl) return null;
    const colors: Record<string, string> = {
      QUALIFIED: "bg-green-100 text-green-700",
      TRIAL_ORDER: "bg-blue-100 text-blue-700",
      SAMPLE_APPROVED: "bg-purple-100 text-purple-700",
      PENDING: "bg-muted text-muted-foreground",
      SUSPENDED: "bg-red-100 text-red-700",
    };
    return <Badge className={cn("text-[10px]", colors[avl.qualificationStatus] || "")}>{avl.qualificationStatus}</Badge>;
  };

  const filteredRFQs = rfqs?.filter(rfq =>
    rfq.rfqNumber.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const activeCount = rfqs?.filter(r => ["DRAFT", "SENT"].includes(r.status)).length || 0;
  const awaitingCount = rfqs?.filter(r => r.status === "SENT").length || 0;
  const currentMonth = new Date().getMonth();
  const closedThisMonth = rfqs?.filter(r => r.status === "CLOSED" && new Date(r.rfqDate).getMonth() === currentMonth).length || 0;

  function addLine() {
    setRfqLines(prev => [...prev, emptyLine(prev.length + 1)]);
  }

  function removeLine(idx: number) {
    setRfqLines(prev => prev.filter((_, i) => i !== idx).map((l, i) => ({ ...l, lineNumber: i + 1 })));
  }

  function updateLine(idx: number, field: keyof RfqLine, value: string) {
    setRfqLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  }

  function handleSave() {
    if (!plantId || !materialCategory || !responseDeadline) {
      toast({ title: "Validation", description: "Plant, category, and deadline are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      header: {
        plantId,
        rfqDate: format(new Date(), "yyyy-MM-dd"),
        responseDeadline,
        materialCategory,
        remarks: remarks || null,
      },
      lines: rfqLines.filter(l => l.materialGradeId || l.description),
      suppliers: selectedSuppliers,
    });
  }

  function openQuotationSheet(rfq: RFQHeader) {
    setQuotationRfq(rfq);
    setQuoteSupplierId(""); setQuoteRef(""); setQuoteValidityDate(""); setQuoteDeliveryDays(""); setQuotePaymentDays("30"); setQuoteLinePrices({});
    setIsQuotationOpen(true);
  }

  function submitQuotation(rfqDetail: any) {
    if (!quoteSupplierId) {
      toast({ title: "Validation", description: "Select a supplier.", variant: "destructive" }); return;
    }
    const lines = (rfqDetail?.lines || []).map((l: any, idx: number) => ({
      rfqLineId: l.id,
      lineNumber: idx + 1,
      unitPrice: quoteLinePrices[idx] || "0",
      discount: "0",
      gstRate: "18",
      lineTotal: String(parseFloat(quoteLinePrices[idx] || "0") * parseFloat(l.quantity || "1")),
    }));
    const totalAmount = lines.reduce((sum: number, l: any) => sum + parseFloat(l.lineTotal), 0);
    quotationMutation.mutate({
      header: {
        rfqId: quotationRfq!.id,
        supplierId: quoteSupplierId,
        quotationRef: quoteRef,
        validityDate: quoteValidityDate || null,
        deliveryDays: quoteDeliveryDays ? parseInt(quoteDeliveryDays) : null,
        paymentTermsDays: parseInt(quotePaymentDays) || 30,
        totalAmount: String(totalAmount),
        status: "RECEIVED",
      },
      lines,
    });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Request for Quotations</h1>
          <p className="text-muted-foreground">Manage and compare supplier quotations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />Refresh
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setIsDrawerOpen(true); }} data-testid="button-create-rfq">
            <Plus className="h-4 w-4 mr-2" />New RFQ
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold" data-testid="stat-active">{activeCount}</div><p className="text-xs text-muted-foreground mt-1">Active RFQs</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-amber-600" data-testid="stat-awaiting">{awaitingCount}</div><p className="text-xs text-muted-foreground mt-1">Awaiting Responses</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-green-600" data-testid="stat-closed">{closedThisMonth}</div><p className="text-xs text-muted-foreground mt-1">Closed This Month</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search RFQs..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search-rfq" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-rfqs">
            <TableHeader>
              <TableRow>
                <TableHead>RFQ Number</TableHead>
                <TableHead>Plant</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filteredRFQs.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No RFQs found</TableCell></TableRow>
              ) : filteredRFQs.map(rfq => (
                <TableRow key={rfq.id} data-testid={`row-rfq-${rfq.id}`}>
                  <TableCell className="font-medium font-mono">{rfq.rfqNumber}</TableCell>
                  <TableCell>{plants?.find(p => p.id === rfq.plantId)?.plantName || rfq.plantId}</TableCell>
                  <TableCell>{format(new Date(rfq.rfqDate), "dd-MMM-yyyy")}</TableCell>
                  <TableCell>{format(new Date(rfq.responseDeadline), "dd-MMM-yyyy")}</TableCell>
                  <TableCell>{rfq.materialCategory}</TableCell>
                  <TableCell>{getStatusBadge(rfq.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {rfq.status === "DRAFT" && (
                        <Button variant="outline" size="sm" onClick={() => statusMutation.mutate({ id: rfq.id, status: "SENT" })} data-testid={`button-send-${rfq.id}`}>
                          <Send className="h-3 w-3 mr-1" />Send
                        </Button>
                      )}
                      {(rfq.status === "SENT" || rfq.status === "RECEIVING") && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => openQuotationSheet(rfq)} data-testid={`button-enter-quote-${rfq.id}`}>
                            Enter Quotation
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => statusMutation.mutate({ id: rfq.id, status: "CLOSED" })} data-testid={`button-close-${rfq.id}`}>
                            Close
                          </Button>
                        </>
                      )}
                      <Link href={`/scm/rfq/${rfq.id}/comparison`}>
                        <Button variant="outline" size="sm" data-testid={`button-view-comparison-${rfq.id}`}>
                          View Comparison
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create RFQ Sheet */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>Create New RFQ</SheetTitle>
            <SheetDescription>Fill in the details to create a Request for Quotation.</SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
            <div className="space-y-5 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plant <span className="text-destructive">*</span></Label>
                  <Select value={plantId} onValueChange={setPlantId} data-testid="select-plant">
                    <SelectTrigger><SelectValue placeholder="Select plant" /></SelectTrigger>
                    <SelectContent>
                      {plants?.map(p => <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Material Category <span className="text-destructive">*</span></Label>
                  <Select value={materialCategory} onValueChange={setMaterialCategory} data-testid="select-category">
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      {materialCategories.map(c => <SelectItem key={c} value={c}>{c.replace("_", " ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Response Deadline <span className="text-destructive">*</span></Label>
                <Input type="date" value={responseDeadline} onChange={e => setResponseDeadline(e.target.value)} data-testid="input-deadline" />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>RFQ Line Items</Label>
                  <Button size="sm" variant="outline" onClick={addLine} data-testid="button-add-line">
                    <Plus className="h-3 w-3 mr-1" />Add Line
                  </Button>
                </div>
                <div className="border rounded-md overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8">#</TableHead>
                        <TableHead>Material Grade</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Target ₹</TableHead>
                        <TableHead>Req Date</TableHead>
                        <TableHead className="w-8"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rfqLines.map((line, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="text-muted-foreground text-xs">{line.lineNumber}</TableCell>
                          <TableCell>
                            <Select value={line.materialGradeId} onValueChange={v => updateLine(idx, "materialGradeId", v)}>
                              <SelectTrigger className="h-8 text-xs w-32"><SelectValue placeholder="Grade" /></SelectTrigger>
                              <SelectContent>
                                {materialGrades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input className="h-8 text-xs w-28" value={line.description} onChange={e => updateLine(idx, "description", e.target.value)} placeholder="Description" /></TableCell>
                          <TableCell><Input className="h-8 text-xs w-16" type="number" value={line.quantity} onChange={e => updateLine(idx, "quantity", e.target.value)} /></TableCell>
                          <TableCell>
                            <Select value={line.uom} onValueChange={v => updateLine(idx, "uom", v)}>
                              <SelectTrigger className="h-8 text-xs w-16"><SelectValue /></SelectTrigger>
                              <SelectContent>{uomOptions.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input className="h-8 text-xs w-20" type="number" value={line.targetPrice} onChange={e => updateLine(idx, "targetPrice", e.target.value)} placeholder="0.00" /></TableCell>
                          <TableCell><Input className="h-8 text-xs w-28" type="date" value={line.requiredDeliveryDate} onChange={e => updateLine(idx, "requiredDeliveryDate", e.target.value)} /></TableCell>
                          <TableCell>
                            {rfqLines.length > 1 && (
                              <Button size="icon" variant="ghost" onClick={() => removeLine(idx)} data-testid={`button-remove-line-${idx}`}>
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Select Suppliers</Label>
                <div className="border rounded-md p-3 space-y-1 max-h-44 overflow-y-auto">
                  {suppliers.map(s => (
                    <div key={s.id} className="flex items-center justify-between gap-2 py-0.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`sup-${s.id}`}
                          checked={selectedSuppliers.includes(s.id)}
                          onChange={e => {
                            if (e.target.checked) setSelectedSuppliers(prev => [...prev, s.id]);
                            else setSelectedSuppliers(prev => prev.filter(id => id !== s.id));
                          }}
                          className="h-4 w-4"
                          data-testid={`checkbox-supplier-${s.id}`}
                        />
                        <Label htmlFor={`sup-${s.id}`} className="text-sm font-normal cursor-pointer">{s.partyName}</Label>
                      </div>
                      {getAvlStatus(s.id)}
                    </div>
                  ))}
                  {suppliers.length === 0 && <p className="text-xs text-muted-foreground">No suppliers found</p>}
                </div>
                {selectedSuppliers.length > 0 && (
                  <p className="text-xs text-muted-foreground">{selectedSuppliers.length} supplier(s) selected</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Internal remarks..." data-testid="textarea-remarks" />
              </div>
            </div>
          </ScrollArea>
          <SheetFooter>
            <Button variant="outline" onClick={() => setIsDrawerOpen(false)} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSave} disabled={createMutation.isPending} data-testid="button-save-rfq">
              {createMutation.isPending ? "Saving..." : "Save RFQ"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Enter Quotation Sheet */}
      {quotationRfq && (
        <QuotationEntrySheet
          rfq={quotationRfq}
          suppliers={suppliers}
          isOpen={isQuotationOpen}
          onClose={() => setIsQuotationOpen(false)}
          quoteSupplierId={quoteSupplierId}
          setQuoteSupplierId={setQuoteSupplierId}
          quoteRef={quoteRef}
          setQuoteRef={setQuoteRef}
          quoteValidityDate={quoteValidityDate}
          setQuoteValidityDate={setQuoteValidityDate}
          quoteDeliveryDays={quoteDeliveryDays}
          setQuoteDeliveryDays={setQuoteDeliveryDays}
          quotePaymentDays={quotePaymentDays}
          setQuotePaymentDays={setQuotePaymentDays}
          quoteLinePrices={quoteLinePrices}
          setQuoteLinePrices={setQuoteLinePrices}
          onSubmit={submitQuotation}
          isPending={quotationMutation.isPending}
        />
      )}
    </div>
  );
}

function QuotationEntrySheet({
  rfq, suppliers, isOpen, onClose,
  quoteSupplierId, setQuoteSupplierId,
  quoteRef, setQuoteRef,
  quoteValidityDate, setQuoteValidityDate,
  quoteDeliveryDays, setQuoteDeliveryDays,
  quotePaymentDays, setQuotePaymentDays,
  quoteLinePrices, setQuoteLinePrices,
  onSubmit, isPending
}: any) {
  const { data: rfqDetail } = useQuery<any>({
    queryKey: [`/api/scm/rfq/${rfq.id}`],
    enabled: isOpen,
  });

  const rfqSupplierIds: string[] = rfqDetail?.suppliers?.map((s: any) => s.supplierId) || [];
  const invitedSuppliers = suppliers.filter((s: any) => rfqSupplierIds.includes(s.id));

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>Enter Quotation — {rfq.rfqNumber}</SheetTitle>
          <SheetDescription>Record a supplier quotation against this RFQ.</SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Supplier <span className="text-destructive">*</span></Label>
              <Select value={quoteSupplierId} onValueChange={setQuoteSupplierId} data-testid="select-quote-supplier">
                <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                <SelectContent>
                  {(invitedSuppliers.length > 0 ? invitedSuppliers : suppliers).map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.partyName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Quotation Ref</Label>
                <Input value={quoteRef} onChange={e => setQuoteRef(e.target.value)} placeholder="QT-2025-001" data-testid="input-quote-ref" />
              </div>
              <div className="space-y-2">
                <Label>Validity Date</Label>
                <Input type="date" value={quoteValidityDate} onChange={e => setQuoteValidityDate(e.target.value)} data-testid="input-validity-date" />
              </div>
              <div className="space-y-2">
                <Label>Delivery Days</Label>
                <Input type="number" value={quoteDeliveryDays} onChange={e => setQuoteDeliveryDays(e.target.value)} placeholder="30" data-testid="input-delivery-days" />
              </div>
              <div className="space-y-2">
                <Label>Payment Terms (days)</Label>
                <Input type="number" value={quotePaymentDays} onChange={e => setQuotePaymentDays(e.target.value)} placeholder="30" data-testid="input-payment-days" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Line Item Prices</Label>
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Qty / UOM</TableHead>
                      <TableHead>Unit Price (₹)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rfqDetail?.lines?.map((line: any, idx: number) => (
                      <TableRow key={line.id}>
                        <TableCell className="text-sm">{line.description || `Line ${line.lineNumber}`}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{line.quantity} {line.uom}</TableCell>
                        <TableCell>
                          <Input
                            className="h-8"
                            type="number"
                            value={quoteLinePrices[idx] || ""}
                            onChange={e => setQuoteLinePrices((prev: any) => ({ ...prev, [idx]: e.target.value }))}
                            placeholder="0.00"
                            data-testid={`input-line-price-${idx}`}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {!rfqDetail?.lines?.length && (
                      <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-4">Loading lines...</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </ScrollArea>
        <SheetFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSubmit(rfqDetail)} disabled={isPending} data-testid="button-save-quotation">
            {isPending ? "Saving..." : "Save Quotation"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
