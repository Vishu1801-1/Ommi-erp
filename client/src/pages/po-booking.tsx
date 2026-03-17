import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileText,
  Brain,
  Sparkles,
  FileSearch,
  Plus,
  X,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Save,
  Loader2,
  AlertCircle,
  ExternalLink,
  PenLine,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import type { Party, CustomerPurchaseOrder, CustomerPurchaseOrderLine } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type WorkflowStep = "upload" | "extracting" | "review" | "confirmed";

type POLineData = {
  lineNumber: number;
  partDescription: string;
  partNumber: string;
  drawingNumber: string;
  materialGrade: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  lineTotal: number;
  requestedDeliveryDate: string;
};

type HeaderData = {
  poNumber: string;
  poDate: string;
  customerId: string;
  customerName: string;
  paymentTerms: string;
  deliveryTerms: string;
  specialInstructions: string;
  currency: string;
};

function getConfidenceBadge(confidence: string | null | undefined) {
  switch (confidence?.toUpperCase()) {
    case "HIGH":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-confidence-high">HIGH Confidence</Badge>;
    case "MEDIUM":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid="badge-confidence-medium">MEDIUM Confidence</Badge>;
    case "LOW":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid="badge-confidence-low">LOW Confidence</Badge>;
    default:
      return null;
  }
}

export default function POBookingPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const urlEnquiryId = params.get("enquiryId") || "";
  const urlQuotationId = params.get("quotationId") || "";
  const urlCustomerId = params.get("customerId") || "";

  const [step, setStep] = useState<WorkflowStep>("upload");
  const [extractedData, setExtractedData] = useState<any>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [editedLines, setEditedLines] = useState<POLineData[]>([]);
  const [headerData, setHeaderData] = useState<HeaderData>({
    poNumber: "",
    poDate: new Date().toISOString().split("T")[0],
    customerId: urlCustomerId,
    customerName: "",
    paymentTerms: "",
    deliveryTerms: "",
    specialInstructions: "",
    currency: "INR",
  });
  const [createdSalesOrders, setCreatedSalesOrders] = useState<any[]>([]);
  const [createdPOId, setCreatedPOId] = useState<string | null>(null);
  const [validations, setValidations] = useState<any[]>([]);
  const [isValidating, setIsValidating] = useState(false);

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });
  const customers = parties?.filter((p) => p.isCustomer) || [];

  const extractPO = async (fileBase64: string, fileName: string, mimeType: string) => {
    const res = await apiRequest("POST", "/api/ai/extract-po", { fileBase64, fileName, mimeType });
    return res.json();
  };

  const createPOMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/customer-purchase-orders", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-purchase-orders"] });
    },
  });

  const createLineMutation = useMutation({
    mutationFn: async ({ poId, line }: { poId: string; line: any }) => {
      const res = await apiRequest("POST", `/api/customer-purchase-orders/${poId}/lines`, line);
      return res.json();
    },
  });

  const confirmPOMutation = useMutation({
    mutationFn: async (poId: string) => {
      const res = await apiRequest("POST", `/api/customer-purchase-orders/${poId}/confirm`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customer-purchase-orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
    },
  });

  const handleFileUpload = useCallback(async (file: File) => {
    const validTypes = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      toast({ title: "Invalid File", description: "Please upload a PDF, PNG, or JPG file.", variant: "destructive" });
      return;
    }

    setUploadedFile(file);
    setStep("extracting");

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = (e.target?.result as string).split(",")[1];
      try {
        const data = await extractPO(base64, file.name, file.type);
        setExtractedData(data);

        const matchedCustomer = customers.find(
          (c) => c.partyName.toLowerCase().includes((data.customerName || "").toLowerCase()) ||
                 (data.customerName || "").toLowerCase().includes(c.partyName.toLowerCase())
        );

        setHeaderData({
          poNumber: data.poNumber || "",
          poDate: data.poDate || new Date().toISOString().split("T")[0],
          customerId: matchedCustomer?.id || urlCustomerId || "",
          customerName: data.customerName || "",
          paymentTerms: data.paymentTerms || "",
          deliveryTerms: data.deliveryTerms || "",
          specialInstructions: data.specialInstructions || "",
          currency: data.currency || "INR",
        });
        setEditedLines(
          data.lineItems?.map((item: any, i: number) => ({
            lineNumber: item.lineNumber || i + 1,
            partDescription: item.partDescription || "",
            partNumber: item.partNumber || "",
            drawingNumber: item.drawingNumber || "",
            materialGrade: item.materialGrade || "",
            quantity: item.quantity || 0,
            uom: item.uom || "PCS",
            unitPrice: item.unitPrice || 0,
            lineTotal: (item.quantity || 0) * (item.unitPrice || 0),
            requestedDeliveryDate: item.requestedDeliveryDate || item.deliveryDate || "",
          })) || []
        );
        setStep("review");
      } catch {
        toast({ title: "Extraction Failed", description: "Could not extract PO data. Please enter manually.", variant: "destructive" });
        setStep("review");
        setHeaderData((prev) => ({ ...prev }));
        setEditedLines([{ lineNumber: 1, partDescription: "", partNumber: "", drawingNumber: "", materialGrade: "", quantity: 0, uom: "PCS", unitPrice: 0, lineTotal: 0, requestedDeliveryDate: "" }]);
      }
    };
    reader.readAsDataURL(file);
  }, [customers, urlCustomerId, toast]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const validateLines = useCallback(async () => {
    const linesToValidate = editedLines.filter(l => l.partNumber?.trim());
    if (linesToValidate.length === 0) {
      setValidations([]);
      return;
    }
    setIsValidating(true);
    try {
      const res = await apiRequest("POST", "/api/products/validate-po-lines", {
        lines: linesToValidate.map(l => ({
          partNumber: l.partNumber,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          drawingNumber: l.drawingNumber,
        }))
      });
      const data = await res.json();
      const vals = data.validations || [];
      setValidations(vals);
      setEditedLines(prev => {
        let updated = false;
        const next = prev.map(line => {
          const v = vals.find((vl: any) => vl.partNumber?.toLowerCase() === line.partNumber?.toLowerCase());
          if (!v?.found) return line;
          const changes: any = {};
          if (v.materialGradeName && !line.materialGrade?.trim()) {
            changes.materialGrade = v.materialGradeName;
          }
          if (v.masterDrawingNumber && !line.drawingNumber?.trim()) {
            changes.drawingNumber = v.masterDrawingNumber;
          }
          if (Object.keys(changes).length > 0) {
            updated = true;
            return { ...line, ...changes };
          }
          return line;
        });
        return updated ? next : prev;
      });
    } catch {
      setValidations([]);
    } finally {
      setIsValidating(false);
    }
  }, [editedLines]);

  useEffect(() => {
    if (step !== "review") return;
    const timer = setTimeout(() => {
      validateLines();
    }, 800);
    return () => clearTimeout(timer);
  }, [editedLines, step, validateLines]);

  const getLineValidation = (partNumber: string) => {
    if (!partNumber?.trim()) return null;
    return validations.find(v => v.partNumber?.toLowerCase() === partNumber.toLowerCase());
  };

  const handleSkipAI = () => {
    setStep("review");
    setEditedLines([{ lineNumber: 1, partDescription: "", partNumber: "", drawingNumber: "", materialGrade: "", quantity: 0, uom: "PCS", unitPrice: 0, lineTotal: 0, requestedDeliveryDate: "" }]);
    if (urlCustomerId) {
      setHeaderData((prev) => ({ ...prev, customerId: urlCustomerId }));
    }
  };

  const updateLine = (index: number, field: keyof POLineData, value: any) => {
    setEditedLines((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      if (field === "quantity" || field === "unitPrice") {
        const qty = field === "quantity" ? Number(value) : updated[index].quantity;
        const price = field === "unitPrice" ? Number(value) : updated[index].unitPrice;
        updated[index].lineTotal = qty * price;
      }
      return updated;
    });
  };

  const addLine = () => {
    setEditedLines((prev) => [
      ...prev,
      {
        lineNumber: prev.length + 1,
        partDescription: "",
        partNumber: "",
        drawingNumber: "",
        materialGrade: "",
        quantity: 0,
        uom: "PCS",
        unitPrice: 0,
        lineTotal: 0,
        requestedDeliveryDate: "",
      },
    ]);
  };

  const removeLine = (index: number) => {
    setEditedLines((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      return updated.map((line, i) => ({ ...line, lineNumber: i + 1 }));
    });
  };

  const calculateSubtotal = () => editedLines.reduce((sum, l) => sum + (l.lineTotal || 0), 0);

  const handleSave = async (andConfirm: boolean) => {
    if (!headerData.poNumber.trim()) {
      toast({ title: "Missing PO Number", description: "Please enter a PO number.", variant: "destructive" });
      return;
    }
    if (!headerData.customerId) {
      toast({ title: "Missing Customer", description: "Please select a customer.", variant: "destructive" });
      return;
    }
    if (editedLines.length === 0) {
      toast({ title: "No Line Items", description: "Please add at least one line item.", variant: "destructive" });
      return;
    }

    try {
      const subtotal = calculateSubtotal();
      const poData = {
        poNumber: headerData.poNumber,
        poDate: headerData.poDate,
        customerId: headerData.customerId,
        quotationId: urlQuotationId || null,
        enquiryId: urlEnquiryId || null,
        currency: headerData.currency,
        subtotal: subtotal.toString(),
        totalAmount: subtotal.toString(),
        paymentTerms: headerData.paymentTerms,
        deliveryTerms: headerData.deliveryTerms,
        specialInstructions: headerData.specialInstructions,
        status: "DRAFT",
        poFileName: uploadedFile?.name || null,
      };

      const createdPO = await createPOMutation.mutateAsync(poData);
      const poId = createdPO.id;
      setCreatedPOId(poId);

      for (const line of editedLines) {
        await createLineMutation.mutateAsync({
          poId,
          line: {
            customerPoId: poId,
            lineNumber: line.lineNumber,
            partDescription: line.partDescription,
            partNumber: line.partNumber || null,
            drawingNumber: line.drawingNumber || null,
            materialGrade: line.materialGrade || null,
            quantity: line.quantity.toString(),
            uom: line.uom,
            unitPrice: line.unitPrice.toString(),
            lineTotal: line.lineTotal.toString(),
            requestedDeliveryDate: line.requestedDeliveryDate || null,
          },
        });
      }

      if (andConfirm) {
        const confirmResult = await confirmPOMutation.mutateAsync(poId);
        setCreatedSalesOrders(confirmResult.salesOrders || []);
        setStep("confirmed");
        toast({ title: "PO Confirmed", description: "Purchase order has been confirmed and sales orders created." });
      } else {
        toast({ title: "PO Saved", description: "Purchase order has been saved as draft." });
        setStep("confirmed");
        setCreatedSalesOrders([]);
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to save purchase order.", variant: "destructive" });
    }
  };

  const isSaving = createPOMutation.isPending || createLineMutation.isPending;
  const isConfirming = confirmPOMutation.isPending;

  return (
    <ScrollArea className="h-full">
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/sales-orders">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Customer PO Booking</h1>
            <p className="text-sm text-muted-foreground">AI-powered purchase order processing workflow</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {["upload", "extracting", "review", "confirmed"].map((s, i) => (
              <div key={s} className="flex items-center gap-1">
                <div
                  className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium border",
                    step === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : ["upload", "extracting", "review", "confirmed"].indexOf(step) > i
                        ? "bg-primary/20 text-primary border-primary/40"
                        : "bg-muted text-muted-foreground border-border"
                  )}
                  data-testid={`step-indicator-${s}`}
                >
                  {i + 1}
                </div>
                {i < 3 && <div className="w-6 h-px bg-border" />}
              </div>
            ))}
          </div>
        </div>

        {urlEnquiryId && (
          <Card>
            <CardContent className="py-3 flex items-center gap-2 flex-wrap">
              <Badge variant="outline" data-testid="badge-linked-enquiry">Linked Enquiry: {urlEnquiryId.slice(0, 8)}...</Badge>
              {urlQuotationId && <Badge variant="outline" data-testid="badge-linked-quotation">Quotation: {urlQuotationId.slice(0, 8)}...</Badge>}
            </CardContent>
          </Card>
        )}

        {step === "upload" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload Purchase Order
                </CardTitle>
                <CardDescription>Upload a customer PO document for AI-powered data extraction</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={cn(
                    "border-2 border-dashed rounded-md p-12 text-center cursor-pointer transition-colors",
                    isDragOver
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="dropzone-upload"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <Upload className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-lg font-medium">Drag & drop your PO document here</p>
                      <p className="text-sm text-muted-foreground mt-1">or click to browse files</p>
                    </div>
                    <p className="text-xs text-muted-foreground">Supports PDF, PNG, JPG, JPEG</p>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileInputChange}
                  data-testid="input-file-upload"
                />
              </CardContent>
            </Card>

            <div className="flex items-center gap-4">
              <Separator className="flex-1" />
              <span className="text-sm text-muted-foreground">OR</span>
              <Separator className="flex-1" />
            </div>

            <Card>
              <CardContent className="py-6 flex flex-col items-center gap-3">
                <PenLine className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Enter PO details manually without AI extraction</p>
                <Button variant="outline" onClick={handleSkipAI} data-testid="button-skip-ai">
                  Skip AI - Enter Manually
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {step === "extracting" && (
          <Card>
            <CardContent className="py-16 flex flex-col items-center gap-6">
              <div className="relative">
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                  <Brain className="h-10 w-10 text-primary" />
                </div>
                <Sparkles className="h-6 w-6 text-primary absolute -top-1 -right-1 animate-bounce" />
                <FileSearch className="h-5 w-5 text-primary absolute -bottom-1 -left-1 animate-bounce" style={{ animationDelay: "0.3s" }} />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold" data-testid="text-extracting-title">AI is reading your purchase order...</h3>
                <p className="text-sm text-muted-foreground">
                  Analyzing {uploadedFile?.name || "document"} and extracting line items
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">This may take a few moments</span>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "review" && (
          <div className="space-y-6">
            {extractedData && (
              <Card>
                <CardContent className="py-3 flex items-center gap-3 flex-wrap">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">AI Extraction Results</span>
                  {getConfidenceBadge(extractedData.confidence)}
                  {extractedData.notes && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {extractedData.notes}
                    </span>
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>PO Header</CardTitle>
                <CardDescription>Review and edit the purchase order details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="poNumber">PO Number</Label>
                    <Input
                      id="poNumber"
                      value={headerData.poNumber}
                      onChange={(e) => setHeaderData((prev) => ({ ...prev, poNumber: e.target.value }))}
                      placeholder="Enter PO number"
                      data-testid="input-po-number"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="poDate">PO Date</Label>
                    <Input
                      id="poDate"
                      type="date"
                      value={headerData.poDate}
                      onChange={(e) => setHeaderData((prev) => ({ ...prev, poDate: e.target.value }))}
                      data-testid="input-po-date"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="customer">Customer</Label>
                    <Select
                      value={headerData.customerId}
                      onValueChange={(val) => setHeaderData((prev) => ({ ...prev, customerId: val }))}
                    >
                      <SelectTrigger data-testid="select-customer">
                        <SelectValue placeholder="Select customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((c) => (
                          <SelectItem key={c.id} value={c.id} data-testid={`select-customer-${c.id}`}>
                            {c.partyName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {headerData.customerName && !headerData.customerId && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        AI detected: "{headerData.customerName}" - please match manually
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="paymentTerms">Payment Terms</Label>
                    <Input
                      id="paymentTerms"
                      value={headerData.paymentTerms}
                      onChange={(e) => setHeaderData((prev) => ({ ...prev, paymentTerms: e.target.value }))}
                      placeholder="e.g., Net 30"
                      data-testid="input-payment-terms"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="deliveryTerms">Delivery Terms</Label>
                    <Input
                      id="deliveryTerms"
                      value={headerData.deliveryTerms}
                      onChange={(e) => setHeaderData((prev) => ({ ...prev, deliveryTerms: e.target.value }))}
                      placeholder="e.g., Ex-Works"
                      data-testid="input-delivery-terms"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={headerData.currency}
                      onValueChange={(val) => setHeaderData((prev) => ({ ...prev, currency: val }))}
                    >
                      <SelectTrigger data-testid="select-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
                    <Label htmlFor="specialInstructions">Special Instructions</Label>
                    <Textarea
                      id="specialInstructions"
                      value={headerData.specialInstructions}
                      onChange={(e) => setHeaderData((prev) => ({ ...prev, specialInstructions: e.target.value }))}
                      placeholder="Any special instructions..."
                      rows={3}
                      data-testid="input-special-instructions"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
                <div>
                  <CardTitle>PO Line Items</CardTitle>
                  <CardDescription>{editedLines.length} item(s)</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Line
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {editedLines.map((line, idx) => {
                  const v = getLineValidation(line.partNumber);
                  const hasWarnings = v && (v.priceWarning || v.moqWarning || v.drawingWarning);
                  return (
                    <div key={idx} className="rounded-md border p-4 space-y-3" data-testid={`row-line-${idx}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-muted-foreground">Line {line.lineNumber}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold whitespace-nowrap" data-testid={`text-line-total-${idx}`}>
                            {headerData.currency} {line.lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeLine(idx)}
                            disabled={editedLines.length <= 1}
                            data-testid={`button-remove-line-${idx}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">Part Description</Label>
                        <Input
                          value={line.partDescription}
                          onChange={(e) => updateLine(idx, "partDescription", e.target.value)}
                          placeholder="Full part description"
                          data-testid={`input-part-desc-${idx}`}
                        />
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Part No.</Label>
                          <Input
                            value={line.partNumber}
                            onChange={(e) => updateLine(idx, "partNumber", e.target.value)}
                            placeholder="e.g. 60908872"
                            data-testid={`input-part-no-${idx}`}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Drawing No.</Label>
                          <Input
                            value={line.drawingNumber}
                            onChange={(e) => updateLine(idx, "drawingNumber", e.target.value)}
                            placeholder="e.g. 10251-03-C1"
                            data-testid={`input-drawing-no-${idx}`}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Material Grade</Label>
                          <Input
                            value={line.materialGrade}
                            onChange={(e) => updateLine(idx, "materialGrade", e.target.value)}
                            placeholder="e.g. EN8, 42CrMo4"
                            data-testid={`input-material-grade-${idx}`}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Delivery Date</Label>
                          <Input
                            type="date"
                            value={line.requestedDeliveryDate}
                            onChange={(e) => updateLine(idx, "requestedDeliveryDate", e.target.value)}
                            data-testid={`input-delivery-date-${idx}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 md:grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Quantity</Label>
                          <div className="flex gap-2">
                            <Input
                              type="number"
                              value={line.quantity || ""}
                              onChange={(e) => updateLine(idx, "quantity", parseFloat(e.target.value) || 0)}
                              placeholder="0"
                              className="flex-1"
                              data-testid={`input-qty-${idx}`}
                            />
                            <Input
                              value={line.uom}
                              onChange={(e) => updateLine(idx, "uom", e.target.value)}
                              className="w-20"
                              data-testid={`input-uom-${idx}`}
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Unit Price ({headerData.currency})</Label>
                          <Input
                            type="number"
                            value={line.unitPrice || ""}
                            onChange={(e) => updateLine(idx, "unitPrice", parseFloat(e.target.value) || 0)}
                            placeholder="0.00"
                            data-testid={`input-unit-price-${idx}`}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-muted-foreground">Line Total</Label>
                          <div className="flex items-center h-9 px-3 rounded-md bg-muted text-sm font-medium">
                            {line.lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>
                      {v?.found && (
                        <div className="flex items-center gap-3 flex-wrap pt-1" data-testid={`row-validation-${idx}`}>
                          <span className="text-xs text-muted-foreground">
                            Matched: {v.productName}
                          </span>
                          {!v.priceWarning && v.masterUnitPrice > 0 && (
                            <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-300 dark:border-green-700" data-testid={`badge-price-ok-${idx}`}>
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Price matches master ({v.masterUnitPrice.toLocaleString()})
                            </Badge>
                          )}
                          {v.priceWarning && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300 dark:border-amber-700" data-testid={`badge-price-warning-${idx}`}>
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {v.priceWarning}
                            </Badge>
                          )}
                          {v.drawingWarning && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300 dark:border-amber-700" data-testid={`badge-drawing-warning-${idx}`}>
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {v.drawingWarning}
                            </Badge>
                          )}
                          {v.moqWarning && (
                            <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-300 dark:border-amber-700" data-testid={`badge-moq-warning-${idx}`}>
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {v.moqWarning}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex justify-end pt-2">
                  <div className="text-right space-y-1">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">Subtotal:</span>
                      <span className="text-lg font-semibold" data-testid="text-subtotal">
                        {headerData.currency} {calculateSubtotal().toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {validations.length > 0 && (
              <Card data-testid="card-validation-summary">
                <CardContent className="py-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    {isValidating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Validating against product master...</span>
                      </>
                    ) : (
                      <>
                        {validations.some(v => v.priceWarning || v.moqWarning || v.drawingWarning) ? (
                          <>
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                              {validations.filter(v => v.priceWarning || v.moqWarning || v.drawingWarning).length} line(s) have validation warnings
                            </span>
                            <span className="text-xs text-muted-foreground">Review warnings above before confirming</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                            <span className="text-sm font-medium text-green-700 dark:text-green-400">
                              All matched lines pass price & MOQ validation
                            </span>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Button
                variant="outline"
                onClick={() => {
                  setStep("upload");
                  setExtractedData(null);
                  setUploadedFile(null);
                }}
                data-testid="button-back-to-upload"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  variant="outline"
                  onClick={() => handleSave(false)}
                  disabled={isSaving || isConfirming}
                  data-testid="button-save-draft"
                >
                  {isSaving && !isConfirming ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                  Save as Draft
                </Button>
                <Button
                  onClick={() => handleSave(true)}
                  disabled={isSaving || isConfirming}
                  data-testid="button-save-confirm"
                >
                  {isConfirming ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-1" />}
                  Save & Create Sales Orders
                </Button>
              </div>
            </div>
          </div>
        )}

        {step === "confirmed" && (
          <div className="space-y-6">
            <Card>
              <CardContent className="py-10 flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-xl font-semibold" data-testid="text-success-title">
                  Purchase Order {createdSalesOrders.length > 0 ? "Confirmed" : "Saved"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  PO #{headerData.poNumber} has been {createdSalesOrders.length > 0 ? "confirmed successfully" : "saved as draft"}
                </p>
              </CardContent>
            </Card>

            {createdSalesOrders.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Created Sales Orders
                  </CardTitle>
                  <CardDescription>{createdSalesOrders.length} sales order(s) generated from this PO</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {createdSalesOrders.map((so: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-md border" data-testid={`card-sales-order-${idx}`}>
                        <div>
                          <p className="font-medium" data-testid={`text-so-number-${idx}`}>{so.orderNumber || `SO-${idx + 1}`}</p>
                          <p className="text-sm text-muted-foreground">{so.description || "Sales Order"}</p>
                        </div>
                        <Link href={`/sales-orders`}>
                          <Button variant="outline" size="sm" data-testid={`button-view-so-${idx}`}>
                            <ExternalLink className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              <Button
                variant="outline"
                onClick={() => {
                  setStep("upload");
                  setExtractedData(null);
                  setUploadedFile(null);
                  setEditedLines([]);
                  setHeaderData({
                    poNumber: "",
                    poDate: new Date().toISOString().split("T")[0],
                    customerId: "",
                    customerName: "",
                    paymentTerms: "",
                    deliveryTerms: "",
                    specialInstructions: "",
                    currency: "INR",
                  });
                  setCreatedSalesOrders([]);
                  setCreatedPOId(null);
                }}
                data-testid="button-book-another"
              >
                <Plus className="h-4 w-4 mr-1" />
                Book Another PO
              </Button>
              <Link href="/sales-orders">
                <Button variant="outline" data-testid="button-go-erp">
                  <ArrowRight className="h-4 w-4 mr-1" />
                  Back to Sales Orders
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
