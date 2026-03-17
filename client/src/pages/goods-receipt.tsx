import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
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
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Beaker,
  Settings2,
  Plus,
  Search,
  RefreshCw,
  FileText,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  PackageCheck,
  ClipboardCheck,
  Warehouse as WarehouseIcon,
  Link as LinkIcon,
  Copy,
  CheckCircle,
  PenLine,
  Printer,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import { BarSizeInput } from "@/components/smart-inputs";
import type { GoodsReceiptNote, GrnLine, Plant, Party, Warehouse, PurchaseOrder, MaterialGrade, StorageLocation, HeatNumber } from "@shared/schema";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { WizardSteps } from "@/components/wizard-steps";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type GRNWithLines = GoodsReceiptNote & { lines?: GrnLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "QC_PENDING", label: "QC Pending" },
  { value: "QC_COMPLETE", label: "QC Complete" },
  { value: "POSTED", label: "Posted" },
  { value: "CANCELLED", label: "Cancelled" },
];

const qcStatusOptions = [
  { value: "PENDING", label: "Pending" },
  { value: "PASSED", label: "Passed" },
  { value: "FAILED", label: "Failed" },
  { value: "CONDITIONAL", label: "Conditional" },
];

const emptyGRN = {
  grnNumber: "",
  plantId: "",
  supplierId: "",
  purchaseOrderId: "",
  grnDate: "",
  supplierInvoiceNumber: "",
  supplierInvoiceDate: "",
  vehicleNumber: "",
  lrNumber: "",
  warehouseId: "",
  freightAmount: "0",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  heatNumber: "",
  supplierHeatNumber: "",
  materialGradeId: "",
  dcQuantity: "",
  receivedQuantity: "",
  acceptedQuantity: "",
  rejectedQuantity: "0",
  uom: "KG",
  numberOfBars: "",
  barSize: "",
  barLength: "",
  unitPrice: "",
  locationId: "",
  qcStatus: "PENDING",
  // MTC Fields
  millName: "",
  mtcNumber: "",
  millHeatNumber: "",
  castNumber: "",
  eWayBillNumber: "",
  chemC: "",
  chemMn: "",
  chemSi: "",
  chemS: "",
  chemP: "",
  chemCr: "",
  chemNi: "",
  chemMo: "",
  chemV: "",
  chemCu: "",
  chemAl: "",
  chemB: "",
  tensileActual: "",
  yieldActual: "",
  elongActual: "",
  mtcVerifStatus: "PENDING",
  hardActual: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "QC_PENDING":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>QC Pending</Badge>;
    case "QC_COMPLETE":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>QC Complete</Badge>;
    case "POSTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Posted</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getQCStatusBadge(qcStatus: string | null) {
  switch (qcStatus) {
    case "PENDING":
      return <Badge variant="secondary">Pending</Badge>;
    case "PASSED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Passed</Badge>;
    case "FAILED":
      return <Badge variant="destructive">Failed</Badge>;
    case "CONDITIONAL":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Conditional</Badge>;
    default:
      return <Badge variant="outline">{qcStatus}</Badge>;
  }
}

function getMtcBadge(status: string | null) {
  switch (status) {
    case "PASSED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-mtc-passed">PASSED</Badge>;
    case "FAILED":
      return <Badge variant="destructive" data-testid="badge-mtc-failed">FAILED</Badge>;
    case "WAIVER_APPROVED":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid="badge-mtc-waiver">WAIVER</Badge>;
    default:
      return <Badge variant="secondary" data-testid="badge-mtc-pending">PENDING</Badge>;
  }
}

function BarMarkingStatusBadge({ status, markedBy, markedAt }: { status: string | null, markedBy?: string | null, markedAt?: string | Date | null }) {
  if (status === "DONE") {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 gap-1">
              <CheckCircle className="w-3 h-3" />
              DONE
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Marked by: {markedBy || "Unknown"}</p>
            <p>At: {markedAt ? format(new Date(markedAt), "dd-MMM-yyyy HH:mm") : "-"}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
  return (
    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 gap-1">
      <PenLine className="w-3 h-3" />
      PENDING
    </Badge>
  );
}

export default function GoodsReceiptPage() {
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isMarkBarsOpen, setIsMarkBarsOpen] = useState(false);
  const [selectedGRN, setSelectedGRN] = useState<GRNWithLines | null>(null);
  const [selectedLineForMarking, setSelectedLineForMarking] = useState<GrnLine | null>(null);
  const [markedBy, setMarkedBy] = useState("");
  const [formData, setFormData] = useState(emptyGRN);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [grnDate, setGrnDate] = useState<Date | undefined>();
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: grns, isLoading, refetch } = useQuery<GoodsReceiptNote[]>({
    queryKey: ["/api/scm/grn"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: warehouses } = useQuery<Warehouse[]>({
    queryKey: ["/api/wms/warehouses"],
  });

  const { data: purchaseOrders } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/scm/purchase-orders"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: storageLocations } = useQuery<StorageLocation[]>({
    queryKey: ["/api/wms/locations"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/heat-numbers"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];
  const approvedPOs = purchaseOrders?.filter(po => 
    po.status === "APPROVED" || po.status === "SENT" || po.status === "ACKNOWLEDGED" || po.status === "PARTIAL"
  ) || [];

  const createMutation = useMutation({
    mutationFn: async (data: { grn: typeof emptyGRN; lines: typeof emptyLine[] }) => {
      let subtotal = 0;
      
      const validLines = data.lines
        .filter(line => line.heatNumber && line.receivedQuantity)
        .map(line => {
          const qty = parseFloat(line.receivedQuantity);
          const price = parseFloat(line.unitPrice) || 0;
          const lineTotal = qty * price;
          subtotal += lineTotal;
          
          return {
            ...line,
            receivedQuantity: line.receivedQuantity,
            acceptedQuantity: line.acceptedQuantity || line.receivedQuantity,
            dcQuantity: line.dcQuantity || null,
            unitPrice: line.unitPrice || null,
            lineTotal: lineTotal > 0 ? lineTotal.toString() : null,
            materialGradeId: line.materialGradeId || null,
            locationId: line.locationId || null,
            numberOfBars: line.numberOfBars ? parseInt(line.numberOfBars) : null,
            barLength: line.barLength || null,
          };
        });
      
      const grnRes = await apiRequest("POST", "/api/scm/grn", {
        ...data.grn,
        grnDate: grnDate ? format(grnDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        supplierInvoiceDate: invoiceDate ? format(invoiceDate, "yyyy-MM-dd") : null,
        purchaseOrderId: data.grn.purchaseOrderId || null,
        freightAmount: data.grn.freightAmount || "0",
        subtotal: subtotal.toString(),
        totalAmount: (subtotal + parseFloat(data.grn.freightAmount || "0")).toString(),
        lines: validLines,
      });
      return await grnRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      setIsCreateOpen(false);
      setFormData(emptyGRN);
      setFormLines([{ ...emptyLine }]);
      setGrnDate(undefined);
      setInvoiceDate(undefined);
      toast({ title: "GRN created", description: "The Goods Receipt Note has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create GRN", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyGRN> }) => {
      await apiRequest("PUT", `/api/scm/grn/${id}`, {
        ...data,
        grnDate: grnDate ? format(grnDate, "yyyy-MM-dd") : undefined,
        supplierInvoiceDate: invoiceDate ? format(invoiceDate, "yyyy-MM-dd") : undefined,
        purchaseOrderId: data.purchaseOrderId || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      setIsEditOpen(false);
      setSelectedGRN(null);
      setGrnDate(undefined);
      setInvoiceDate(undefined);
      toast({ title: "GRN updated", description: "The Goods Receipt Note has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update GRN", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/scm/grn/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      toast({ title: "Status updated", description: "The GRN status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const verifyMtcMutation = useMutation({
    mutationFn: async ({ grnId, lineId, actuals }: { grnId: string; lineId: string; actuals: any }) => {
      const res = await apiRequest("POST", `/api/scm/grn/${grnId}/lines/${lineId}/verify-mtc`, { actuals });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      toast({ title: "MTC Verified", description: "MTC verification results updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Verification Failed", description: error.message, variant: "destructive" });
    },
  });

  const markBarsMutation = useMutation({
    mutationFn: async ({ heatNumberId, markedBy }: { heatNumberId: string; markedBy: string }) => {
      await apiRequest("PATCH", `/api/wms/heat-numbers/${heatNumberId}/mark-bars`, { markedBy });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heat-numbers"] });
      setIsMarkBarsOpen(false);
      setSelectedLineForMarking(null);
      toast({ title: "Bar marking confirmed", description: "The bar marking has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to confirm bar marking", variant: "destructive" });
    },
  });

  const markAllBarsMutation = useMutation({
    mutationFn: async ({ grnId, markedBy }: { grnId: string; markedBy: string }) => {
      const grn = await (await fetch(`/api/scm/grn/${grnId}`, { credentials: "include" })).json();
      const lines = grn.lines || [];
      const pendingLines = lines.filter((l: any) => {
        const hn = heatNumbers?.find(h => h.grnId === grnId && h.heatNumber === l.heatNumber && h.uin === l.uin);
        return hn && hn.barMarkingStatus === "PENDING";
      });

      for (const line of pendingLines) {
        const hn = heatNumbers?.find(h => h.grnId === grnId && h.heatNumber === line.heatNumber && h.uin === line.uin);
        if (hn) {
          await apiRequest("PATCH", `/api/wms/heat-numbers/${hn.id}/mark-bars`, { markedBy });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/grn"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heat-numbers"] });
      toast({ title: "All bars marked", description: "All lines in this GRN have been marked as done." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to mark all bars", variant: "destructive" });
    },
  });

  const updateLineMtc = (index: number, field: string, value: string) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormLines(newLines);
  };

  const filteredGRNs = grns?.filter(grn => {
    const supplierName = (grn as any).supplierName || suppliers.find(s => s.id === grn.supplierId)?.partyName || "";
    const po = purchaseOrders?.find(p => p.id === grn.purchaseOrderId);
    const matchesSearch = 
      grn.grnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplierName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (po?.poNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "ALL" || grn.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const toggleRowExpanded = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      const response = await fetch(`/api/scm/grn/${id}`, { credentials: "include" });
      const data = await response.json();
      setSelectedGRN(data);
    }
    setExpandedRows(newExpanded);
  };

  const openEditDialog = (grn: GoodsReceiptNote) => {
    setFormData({
      grnNumber: grn.grnNumber,
      plantId: grn.plantId,
      supplierId: grn.supplierId,
      purchaseOrderId: grn.purchaseOrderId || "",
      grnDate: grn.grnDate || "",
      supplierInvoiceNumber: grn.supplierInvoiceNumber || "",
      supplierInvoiceDate: grn.supplierInvoiceDate || "",
      vehicleNumber: grn.vehicleNumber || "",
      lrNumber: grn.lrNumber || "",
      warehouseId: grn.warehouseId,
      freightAmount: grn.freightAmount || "0",
      remarks: grn.remarks || "",
    });
    setGrnDate(grn.grnDate ? new Date(grn.grnDate) : undefined);
    setInvoiceDate(grn.supplierInvoiceDate ? new Date(grn.supplierInvoiceDate) : undefined);
    setSelectedGRN(grn);
    setIsEditOpen(true);
  };

  const openViewDialog = async (grn: GoodsReceiptNote) => {
    const response = await fetch(`/api/scm/grn/${grn.id}`, { credentials: "include" });
    const data = await response.json();
    setSelectedGRN(data);
    setIsViewOpen(true);
  };

  const openMarkBarsDialog = (line: GrnLine) => {
    setSelectedLineForMarking(line);
    setMarkedBy("");
    setIsMarkBarsOpen(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: "UIN copied to clipboard" });
  };

  const handlePrintTags = (grn: GRNWithLines) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const supplier = suppliers.find(s => s.id === grn.supplierId)?.partyName || "-";
    const date = grn.grnDate ? format(new Date(grn.grnDate), "dd-MMM-yyyy") : "-";

    const labelsHtml = (grn.lines || []).map(line => `
      <div style="border: 2px solid black; padding: 20px; margin: 10px; width: 400px; font-family: sans-serif; page-break-inside: avoid;">
        <div style="text-align: center; margin-bottom: 10px;">
          <div style="font-size: 48px; font-weight: bold; border-bottom: 2px solid black; padding-bottom: 5px; font-family: monospace;">${line.uin || "N/A"}</div>
          <div style="font-size: 14px; margin-top: 5px;">UNIQUE IDENTIFICATION NUMBER</div>
        </div>
        <div style="display: grid; grid-template-cols: 1fr 1fr; gap: 10px; font-size: 14px;">
          <div><strong>Heat No:</strong> ${line.heatNumber}</div>
          <div><strong>Grade:</strong> ${materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}</div>
          <div><strong>Bars:</strong> ${line.numberOfBars || "-"}</div>
          <div><strong>Weight:</strong> ${line.acceptedQuantity || line.receivedQuantity} ${line.uom}</div>
          <div><strong>GRN No:</strong> ${grn.grnNumber}</div>
          <div><strong>Date:</strong> ${date}</div>
        </div>
        <div style="margin-top: 10px; font-size: 14px;">
          <strong>Supplier:</strong> ${supplier}
        </div>
      </div>
    `).join("");

    printWindow.document.write(`
      <html>
        <head><title>Print UIN Tags - ${grn.grnNumber}</title></head>
        <body style="display: flex; flex-wrap: wrap; justify-content: center;">
          ${labelsHtml}
          <script>
            window.onload = function() { window.print(); window.close(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const addLine = () => {
    setFormLines([...formLines, { ...emptyLine, lineNumber: formLines.length + 1 }]);
  };

  const removeLine = (index: number) => {
    if (formLines.length > 1) {
      setFormLines(formLines.filter((_, i) => i !== index));
    }
  };

  const updateLine = (index: number, field: string, value: string) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    
    if (field === "receivedQuantity" || field === "rejectedQuantity") {
      const received = parseFloat(field === "receivedQuantity" ? value : newLines[index].receivedQuantity) || 0;
      const rejected = parseFloat(field === "rejectedQuantity" ? value : newLines[index].rejectedQuantity) || 0;
      newLines[index].acceptedQuantity = (received - rejected).toString();
    }
    
    setFormLines(newLines);
  };

  const generateGRNNumber = () => {
    const date = new Date();
    const prefix = "GRN";
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    return `${prefix}${year}${month}${random}`;
  };

  const getWarehouseLocations = (warehouseId: string) => {
    return storageLocations?.filter(loc => loc.warehouseId === warehouseId) || [];
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const draftCount = grns?.filter(grn => grn.status === "DRAFT").length || 0;
  const qcPendingCount = grns?.filter(grn => grn.status === "QC_PENDING").length || 0;
  const postedCount = grns?.filter(grn => grn.status === "POSTED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Goods Receipt Notes</h1>
          <p className="text-muted-foreground">Receive materials with heat traceability</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            size="sm" 
            onClick={() => { 
              setFormData({ ...emptyGRN, grnNumber: generateGRNNumber() }); 
              setFormLines([{ ...emptyLine }]);
              setGrnDate(new Date());
              setInvoiceDate(undefined);
              setIsCreateOpen(true); 
            }} 
            data-testid="button-create-grn"
          >
            <Plus className="w-4 h-4 mr-2" />
            New GRN
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total GRNs</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{grns?.length || 0}</p>
              </div>
              <PackageCheck className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-500/5 border-gray-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold" data-testid="stat-draft">{draftCount}</p>
              </div>
              <FileText className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">QC Pending</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-qc-pending">{qcPendingCount}</p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Posted</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-posted">{postedCount}</p>
              </div>
              <WarehouseIcon className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-muted-foreground" />
                Goods Receipt Notes
              </CardTitle>
              <CardDescription>All GRNs ({filteredGRNs.length} shown)</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search GRNs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-[250px]"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isMobile ? (
            <div className="-mx-6" data-testid="mobile-list-grn">
              {filteredGRNs.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <PackageCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No goods receipt notes found</p>
                </div>
              ) : filteredGRNs.map((grn) => {
                const po = purchaseOrders?.find(p => p.id === grn.purchaseOrderId);
                const warehouse = warehouses?.find(w => w.id === grn.warehouseId);
                const supplier = parties?.find(p => p.id === grn.supplierId);
                return (
                  <div
                    key={grn.id}
                    className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                    onClick={() => { setSelectedGRN(grn as any); setIsViewOpen(true); }}
                    data-testid={`card-grn-${grn.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[15px] font-medium text-foreground">{grn.grnNumber}</span>
                        {getStatusBadge(grn.status)}
                      </div>
                      <p className="text-[13px] text-muted-foreground truncate">{supplier?.partyName || "—"}</p>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                        {po && <span className="text-[12px] text-muted-foreground">{po.poNumber}</span>}
                        {warehouse && <span className="text-[12px] text-muted-foreground">{warehouse.warehouseCode}</span>}
                        {grn.grnDate && <span className="text-[12px] text-muted-foreground">{format(new Date(grn.grnDate), "dd MMM yy")}</span>}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : (
          <ScrollArea className="h-[500px]">
            <Table data-testid="table-grn">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead>GRN Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>PO Number</TableHead>
                  <TableHead>Warehouse</TableHead>
                  <TableHead>QC Status</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[150px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGRNs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      <PackageCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No goods receipt notes found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGRNs.map((grn) => {
                    const po = purchaseOrders?.find(p => p.id === grn.purchaseOrderId);
                    const warehouse = warehouses?.find(w => w.id === grn.warehouseId);
                    return (
                      <Collapsible key={grn.id} asChild>
                        <>
                          <TableRow data-testid={`row-grn-${grn.id}`}>
                            <TableCell>
                              <CollapsibleTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6"
                                  onClick={() => toggleRowExpanded(grn.id)}
                                  data-testid={`button-expand-${grn.id}`}
                                >
                                  {expandedRows.has(grn.id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            </TableCell>
                            <TableCell className="font-mono font-medium">{grn.grnNumber}</TableCell>
                            <TableCell>{grn.grnDate ? format(new Date(grn.grnDate), "dd-MMM-yyyy") : "-"}</TableCell>
                            <TableCell>{(grn as any).supplierName || suppliers.find(s => s.id === grn.supplierId)?.partyName || "-"}</TableCell>
                            <TableCell>
                              {po ? (
                                <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                  <LinkIcon className="w-3 h-3" />
                                  {po.poNumber}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell>{warehouse?.warehouseName || "-"}</TableCell>
                            <TableCell>{getQCStatusBadge(grn.qcStatus)}</TableCell>
                            <TableCell>{getStatusBadge(grn.status)}</TableCell>
                            <TableCell className="text-right font-mono">
                              {grn.totalAmount ? `₹${parseFloat(grn.totalAmount).toLocaleString("en-IN")}` : "-"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openViewDialog(grn)}
                                  title="View Details"
                                  data-testid={`button-view-grn-${grn.id}`}
                                >
                                  <FileText className="w-4 h-4" />
                                </Button>
                                {grn.status === "DRAFT" && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => openEditDialog(grn)}
                                      title="Edit"
                                      data-testid={`button-edit-grn-${grn.id}`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => statusMutation.mutate({ id: grn.id, status: "QC_PENDING" })}
                                      title="Send for QC"
                                      data-testid={`button-qc-grn-${grn.id}`}
                                    >
                                      <ClipboardCheck className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                                {grn.status === "QC_PENDING" && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-green-600"
                                    onClick={() => statusMutation.mutate({ id: grn.id, status: "QC_COMPLETE" })}
                                    title="Complete QC"
                                    data-testid={`button-complete-qc-grn-${grn.id}`}
                                  >
                                    ✓
                                  </Button>
                                )}
                                {grn.status === "QC_COMPLETE" && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => statusMutation.mutate({ id: grn.id, status: "POSTED" })}
                                    title="Post to Inventory"
                                    data-testid={`button-post-grn-${grn.id}`}
                                  >
                                    <WarehouseIcon className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                          {expandedRows.has(grn.id) && selectedGRN?.id === grn.id && (
                            <TableRow>
                              <TableCell colSpan={10} className="bg-muted/30 p-4">
                                <div className="space-y-4">
                                  {/* What's Next strip */}
                                  {(grn.status === "QC_PENDING" || grn.status === "QC_COMPLETE") && (
                                    <div className="flex items-center justify-between gap-4 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                                      <div className="flex items-center gap-2 text-sm">
                                        <span className="font-semibold text-primary">What's Next</span>
                                        <span className="text-muted-foreground">
                                          {grn.status === "QC_PENDING" && "GRN is pending quality inspection — create an inspection request."}
                                          {grn.status === "QC_COMPLETE" && "QC complete — post to inventory to make stock available."}
                                        </span>
                                      </div>
                                      <div className="flex-shrink-0">
                                        {grn.status === "QC_PENDING" && (
                                          <Link href="/inspections">
                                            <Button size="sm" data-testid={`button-create-inspection-${grn.id}`}>
                                              Create Inspection <ArrowRight className="ml-1 h-3 w-3" />
                                            </Button>
                                          </Link>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-4 gap-4 text-sm">
                                    <div>
                                      <span className="text-muted-foreground">Supplier Invoice:</span>
                                      <p className="font-medium">{selectedGRN.supplierInvoiceNumber || "-"}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Invoice Date:</span>
                                      <p>{selectedGRN.supplierInvoiceDate ? format(new Date(selectedGRN.supplierInvoiceDate), "dd-MMM-yyyy") : "-"}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">Vehicle No:</span>
                                      <p>{selectedGRN.vehicleNumber || "-"}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">LR No:</span>
                                      <p>{selectedGRN.lrNumber || "-"}</p>
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <p className="text-sm font-medium mb-2">GRN Lines (Heat-wise)</p>
                                    {selectedGRN.lines && selectedGRN.lines.length > 0 ? (
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Line #</TableHead>
                                            <TableHead>UIN</TableHead>
                                            <TableHead>Marking</TableHead>
                                            <TableHead>Heat Number</TableHead>
                                            <TableHead>Supplier Heat</TableHead>
                                            <TableHead>Material Grade</TableHead>
                                            <TableHead className="text-right">Received Qty</TableHead>
                                            <TableHead className="text-right">Accepted Qty</TableHead>
                                            <TableHead className="text-right">Rejected Qty</TableHead>
                                            <TableHead>UOM</TableHead>
                                            <TableHead>Bar Info</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>QC Status</TableHead>
                                            <TableHead>MTC Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {selectedGRN.lines.map(line => {
                                            const hn = heatNumbers?.find(h => h.grnId === selectedGRN.id && h.heatNumber === line.heatNumber && h.uin === line.uin);
                                            return (
                                              <TableRow key={line.id}>
                                                <TableCell>{line.lineNumber}</TableCell>
                                                <TableCell>
                                                  {line.uin ? (
                                                    <div className="flex items-center gap-1">
                                                      <Badge variant="outline" className="font-mono">{line.uin}</Badge>
                                                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(line.uin!)}>
                                                        <Copy className="h-3 w-3" />
                                                      </Button>
                                                    </div>
                                                  ) : "—"}
                                                </TableCell>
                                                <TableCell>
                                                  {hn ? (
                                                    <BarMarkingStatusBadge 
                                                      status={hn.barMarkingStatus} 
                                                      markedBy={hn.barMarkedBy} 
                                                      markedAt={hn.barMarkedAt} 
                                                    />
                                                  ) : "—"}
                                                </TableCell>
                                                <TableCell className="font-mono font-medium">{line.heatNumber}</TableCell>
                                                <TableCell>{line.supplierHeatNumber || "-"}</TableCell>
                                                <TableCell>
                                                  {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                                                </TableCell>
                                                <TableCell className="text-right font-mono">{line.receivedQuantity}</TableCell>
                                                <TableCell className="text-right font-mono">{line.acceptedQuantity || line.receivedQuantity}</TableCell>
                                                <TableCell className="text-right font-mono text-red-600">{line.rejectedQuantity || 0}</TableCell>
                                                <TableCell>{line.uom}</TableCell>
                                                <TableCell>
                                                  {line.numberOfBars ? `${line.numberOfBars} x ${line.barSize || ""}` : "-"}
                                                </TableCell>
                                                <TableCell>
                                                  {storageLocations?.find(loc => loc.id === line.locationId)?.locationCode || "-"}
                                                </TableCell>
                                                <TableCell>{getQCStatusBadge(line.qcStatus)}</TableCell>
                                                <TableCell>{getMtcBadge(line.mtcVerifStatus)}</TableCell>
                                                <TableCell>
                                                  {grn.status === "POSTED" && hn?.barMarkingStatus === "PENDING" && (
                                                    <Button variant="outline" size="sm" onClick={() => openMarkBarsDialog(line)}>
                                                      Mark Bars
                                                    </Button>
                                                  )}
                                                </TableCell>
                                              </TableRow>
                                            );
                                          })}
                                        </TableBody>
                                      </Table>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">No lines added</p>
                                    )}
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      </Collapsible>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Goods Receipt Note</DialogTitle>
            <DialogDescription>Create GRN with heat number traceability</DialogDescription>
          </DialogHeader>
          <WizardSteps
            steps={[
              { label: "Header Info" },
              { label: "Line Items" },
              { label: "Review" },
            ]}
            currentStep={
              formLines.some(l => l.materialGradeId || l.invoicedQty)
                ? 2
                : (formData.grnNumber && formData.plantId)
                ? 1
                : 0
            }
            className="mb-2"
          />
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="grnNumber">GRN Number *</Label>
                <Input
                  id="grnNumber"
                  value={formData.grnNumber}
                  onChange={(e) => setFormData({ ...formData, grnNumber: e.target.value })}
                  data-testid="input-grn-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantId">Plant *</Label>
                <Select 
                  value={formData.plantId} 
                  onValueChange={(v) => setFormData({ ...formData, plantId: v })}
                >
                  <SelectTrigger data-testid="select-plant">
                    <SelectValue placeholder="Select a plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map((plant) => (
                      <SelectItem key={plant.id} value={plant.id}>
                        {plant.plantCode} - {plant.plantName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierId">Supplier *</Label>
                <Select 
                  value={formData.supplierId} 
                  onValueChange={(v) => setFormData({ ...formData, supplierId: v })}
                >
                  <SelectTrigger data-testid="select-supplier">
                    <SelectValue placeholder="Select a supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.partyCode} - {supplier.partyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="warehouseId">Warehouse *</Label>
                <Select 
                  value={formData.warehouseId} 
                  onValueChange={(v) => setFormData({ ...formData, warehouseId: v })}
                >
                  <SelectTrigger data-testid="select-warehouse">
                    <SelectValue placeholder="Select a warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((warehouse) => (
                      <SelectItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.warehouseCode} - {warehouse.warehouseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>GRN Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !grnDate && "text-muted-foreground"
                      )}
                      data-testid="input-grn-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {grnDate ? format(grnDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={grnDate}
                      onSelect={setGrnDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="purchaseOrderId">Purchase Order (Optional)</Label>
                <Select 
                  value={formData.purchaseOrderId || "_none"} 
                  onValueChange={(v) => setFormData({ ...formData, purchaseOrderId: v === "_none" ? "" : v })}
                >
                  <SelectTrigger data-testid="select-po">
                    <SelectValue placeholder="Link to PO" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {approvedPOs.map((po) => (
                      <SelectItem key={po.id} value={po.id}>
                        {po.poNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierInvoiceNumber">Supplier Invoice No.</Label>
                <Input
                  id="supplierInvoiceNumber"
                  value={formData.supplierInvoiceNumber}
                  onChange={(e) => setFormData({ ...formData, supplierInvoiceNumber: e.target.value })}
                  data-testid="input-invoice-number"
                />
              </div>
              <div className="space-y-2">
                <Label>Invoice Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !invoiceDate && "text-muted-foreground"
                      )}
                      data-testid="input-invoice-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {invoiceDate ? format(invoiceDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={invoiceDate}
                      onSelect={setInvoiceDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                <Input
                  id="vehicleNumber"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  placeholder="e.g., MH12AB1234"
                  data-testid="input-vehicle-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lrNumber">LR Number</Label>
                <Input
                  id="lrNumber"
                  value={formData.lrNumber}
                  onChange={(e) => setFormData({ ...formData, lrNumber: e.target.value })}
                  data-testid="input-lr-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freightAmount">Freight Amount</Label>
                <Input
                  id="freightAmount"
                  type="number"
                  value={formData.freightAmount}
                  onChange={(e) => setFormData({ ...formData, freightAmount: e.target.value })}
                  data-testid="input-freight"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                data-testid="input-remarks"
              />
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <Label className="text-base font-medium">GRN Lines (Heat-wise)</Label>
                  <p className="text-xs text-muted-foreground">Each line must have a unique heat number for traceability</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Line
                </Button>
              </div>
              <div className="space-y-4">
                {formLines.map((line, index) => (
                  <div key={index} className="border p-3 rounded-md space-y-3">
                    <div className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Heat Number *</Label>
                        <Input
                          value={line.heatNumber}
                          onChange={(e) => updateLine(index, "heatNumber", e.target.value)}
                          placeholder="Internal Heat No"
                          data-testid={`input-line-heat-${index}`}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Supplier Heat No</Label>
                        <Input
                          value={line.supplierHeatNumber}
                          onChange={(e) => updateLine(index, "supplierHeatNumber", e.target.value)}
                          placeholder="Supplier's Heat No"
                          data-testid={`input-line-supplier-heat-${index}`}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Material Grade</Label>
                        <Select 
                          value={line.materialGradeId} 
                          onValueChange={(v) => updateLine(index, "materialGradeId", v)}
                        >
                          <SelectTrigger data-testid={`select-line-grade-${index}`}>
                            <SelectValue placeholder="Grade" />
                          </SelectTrigger>
                          <SelectContent>
                            {materialGrades?.map((grade) => (
                              <SelectItem key={grade.id} value={grade.id}>
                                {grade.gradeCode}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs">DC Qty</Label>
                        <Input
                          type="number"
                          value={line.dcQuantity}
                          onChange={(e) => updateLine(index, "dcQuantity", e.target.value)}
                          placeholder="0"
                          data-testid={`input-line-dc-qty-${index}`}
                        />
                      </div>
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs">Received Qty *</Label>
                        <Input
                          type="number"
                          value={line.receivedQuantity}
                          onChange={(e) => updateLine(index, "receivedQuantity", e.target.value)}
                          placeholder="0"
                          data-testid={`input-line-received-qty-${index}`}
                        />
                      </div>
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs">Rejected Qty</Label>
                        <Input
                          type="number"
                          value={line.rejectedQuantity}
                          onChange={(e) => updateLine(index, "rejectedQuantity", e.target.value)}
                          placeholder="0"
                          data-testid={`input-line-rejected-qty-${index}`}
                        />
                      </div>
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs">Accepted</Label>
                        <div className="h-9 px-3 py-2 text-sm bg-muted rounded-md font-mono">
                          {line.acceptedQuantity || "-"}
                        </div>
                      </div>
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs">UOM</Label>
                        <Select 
                          value={line.uom} 
                          onValueChange={(v) => updateLine(index, "uom", v)}
                        >
                          <SelectTrigger data-testid={`select-line-uom-${index}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="KG">KG</SelectItem>
                            <SelectItem value="PCS">PCS</SelectItem>
                            <SelectItem value="MTR">MTR</SelectItem>
                            <SelectItem value="NOS">NOS</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeLine(index)}
                          disabled={formLines.length === 1}
                          data-testid={`button-remove-line-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-1 space-y-1">
                        <Label className="text-xs"># of Bars</Label>
                        <Input
                          type="number"
                          value={line.numberOfBars}
                          onChange={(e) => updateLine(index, "numberOfBars", e.target.value)}
                          placeholder="0"
                          data-testid={`input-line-bars-${index}`}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Bar Size</Label>
                        <BarSizeInput
                          value={line.barSize}
                          onChange={(v) => updateLine(index, "barSize", v)}
                          testIdPrefix={`grn-line-${index}-`}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Bar Length (mm)</Label>
                        <Input
                          type="number"
                          value={line.barLength}
                          onChange={(e) => updateLine(index, "barLength", e.target.value)}
                          placeholder="0"
                          data-testid={`input-line-bar-length-${index}`}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">Unit Price</Label>
                        <Input
                          type="number"
                          value={line.unitPrice}
                          onChange={(e) => updateLine(index, "unitPrice", e.target.value)}
                          placeholder="0.00"
                          data-testid={`input-line-price-${index}`}
                        />
                      </div>
                      <div className="col-span-3 space-y-1">
                        <Label className="text-xs">Storage Location</Label>
                        <Select 
                          value={line.locationId} 
                          onValueChange={(v) => updateLine(index, "locationId", v)}
                        >
                          <SelectTrigger data-testid={`select-line-location-${index}`}>
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                          <SelectContent>
                            {formData.warehouseId && getWarehouseLocations(formData.warehouseId).map((loc) => (
                              <SelectItem key={loc.id} value={loc.id}>
                                {loc.locationCode} - {loc.locationName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs">QC Status</Label>
                        <Select 
                          value={line.qcStatus} 
                          onValueChange={(v) => updateLine(index, "qcStatus", v)}
                        >
                          <SelectTrigger data-testid={`select-line-qc-${index}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {qcStatusOptions.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Accordion type="single" collapsible className="mt-2">
                      <AccordionItem value="mtc-details" className="border-none">
                        <AccordionTrigger className="py-2 hover:no-underline bg-muted/50 px-3 rounded-md">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span className="text-sm font-medium">MTC Details & Chemistry Verification</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 px-3 space-y-4">
                          <div className="grid grid-cols-5 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Mill Name</Label>
                              <Input
                                value={line.millName}
                                onChange={(e) => updateLineMtc(index, "millName", e.target.value)}
                                placeholder="Mill Name"
                                className="h-8"
                                data-testid={`input-line-mill-name-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">MTC Number</Label>
                              <Input
                                value={line.mtcNumber}
                                onChange={(e) => updateLineMtc(index, "mtcNumber", e.target.value)}
                                placeholder="MTC #"
                                data-testid={`input-line-mtc-num-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Mill Heat No.</Label>
                              <Input
                                value={line.millHeatNumber}
                                onChange={(e) => updateLineMtc(index, "millHeatNumber", e.target.value)}
                                placeholder="Mill Heat #"
                                data-testid={`input-line-mill-heat-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Cast Number</Label>
                              <Input
                                value={line.castNumber}
                                onChange={(e) => updateLineMtc(index, "castNumber", e.target.value)}
                                placeholder="Cast #"
                                data-testid={`input-line-cast-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">E-Way Bill No.</Label>
                              <Input
                                value={line.eWayBillNumber}
                                onChange={(e) => updateLineMtc(index, "eWayBillNumber", e.target.value)}
                                placeholder="E-Way Bill #"
                                data-testid={`input-line-ewb-${index}`}
                              />
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm font-semibold flex items-center gap-2">
                                <Beaker className="w-4 h-4" />
                                Chemistry Results (%)
                              </Label>
                            </div>
                            
                            <div className="grid grid-cols-8 gap-2">
                              {['C', 'Mn', 'Si', 'S', 'P', 'Cr', 'Ni', 'Mo'].map((el) => {
                                const grade = materialGrades?.find(g => g.id === line.materialGradeId);
                                const minKey = `${el.toLowerCase()}Min`;
                                const maxKey = `${el.toLowerCase()}Max`;
                                const fieldKey = `chem${el}`;
                                const min = grade ? (grade as any)[minKey] : null;
                                const max = grade ? (grade as any)[maxKey] : null;
                                const actual = (line as any)[fieldKey];
                                
                                const val = parseFloat(actual);
                                const minVal = min ? parseFloat(min) : -Infinity;
                                const maxVal = max ? parseFloat(max) : Infinity;
                                const isPassed = !isNaN(val) && val >= minVal && val <= maxVal;
                                const isFailed = !isNaN(val) && (val < minVal || val > maxVal);

                                return (
                                  <div key={el} className="space-y-1 border rounded-sm p-2 bg-background/50">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-bold">{el}</span>
                                      {isPassed && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                                      {isFailed && <XCircle className="w-3 h-3 text-red-500" />}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground flex justify-between">
                                      <span>Min: {min || '0'}</span>
                                      <span>Max: {max || '—'}</span>
                                    </div>
                                    <Input
                                      value={actual}
                                      onChange={(e) => updateLineMtc(index, fieldKey, e.target.value)}
                                      className={cn(
                                        "h-7 text-xs px-1",
                                        isFailed && "border-red-500 focus-visible:ring-red-500"
                                      )}
                                      placeholder="Act"
                                      data-testid={`input-chem-${el}-${index}`}
                                    />
                                  </div>
                                );
                              })}
                            </div>

                            <Collapsible>
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                                  <Settings2 className="w-3 h-3 mr-1" />
                                  Secondary Elements (V, Cu, Al, B)
                                </Button>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="grid grid-cols-4 gap-2 mt-2">
                                {['V', 'Cu', 'Al', 'B'].map((el) => {
                                  const grade = materialGrades?.find(g => g.id === line.materialGradeId);
                                  const minKey = `${el.toLowerCase()}Min`;
                                  const maxKey = `${el.toLowerCase()}Max`;
                                  const fieldKey = `chem${el}`;
                                  const min = grade ? (grade as any)[minKey] : null;
                                  const max = grade ? (grade as any)[maxKey] : null;
                                  const actual = (line as any)[fieldKey];
                                  
                                  const val = parseFloat(actual);
                                  const minVal = min ? parseFloat(min) : -Infinity;
                                  const maxVal = max ? parseFloat(max) : Infinity;
                                  const isPassed = !isNaN(val) && val >= minVal && val <= maxVal;
                                  const isFailed = !isNaN(val) && (val < minVal || val > maxVal);

                                  return (
                                    <div key={el} className="space-y-1 border rounded-sm p-2 bg-background/50">
                                      <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold">{el}</span>
                                        {isPassed && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                                        {isFailed && <XCircle className="w-3 h-3 text-red-500" />}
                                      </div>
                                      <div className="text-[10px] text-muted-foreground flex justify-between">
                                        <span>Min: {min || '0'}</span>
                                        <span>Max: {max || '—'}</span>
                                      </div>
                                      <Input
                                        value={actual}
                                        onChange={(e) => updateLineMtc(index, fieldKey, e.target.value)}
                                        className={cn("h-7 text-xs px-1", isFailed && "border-red-500")}
                                        placeholder="Act"
                                        data-testid={`input-chem-${el}-${index}`}
                                      />
                                    </div>
                                  );
                                })}
                              </CollapsibleContent>
                            </Collapsible>
                          </div>

                          <div className="grid grid-cols-4 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs">Tensile (MPa)</Label>
                              <Input
                                value={line.tensileActual}
                                onChange={(e) => updateLineMtc(index, "tensileActual", e.target.value)}
                                placeholder="Act"
                                data-testid={`input-line-tensile-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Yield (MPa)</Label>
                              <Input
                                value={line.yieldActual}
                                onChange={(e) => updateLineMtc(index, "yieldActual", e.target.value)}
                                placeholder="Act"
                                data-testid={`input-line-yield-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Elongation (%)</Label>
                              <Input
                                value={line.elongActual}
                                onChange={(e) => updateLineMtc(index, "elongActual", e.target.value)}
                                placeholder="Act"
                                data-testid={`input-line-elong-${index}`}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Hardness (HB)</Label>
                              <Input
                                value={line.hardActual}
                                onChange={(e) => updateLineMtc(index, "hardActual", e.target.value)}
                                placeholder="Act"
                                data-testid={`input-line-hard-${index}`}
                              />
                            </div>
                          </div>

                          {line.mtcVerifStatus === "FAILED" && (
                            <Alert variant="destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertTitle>Verification Failed</AlertTitle>
                              <AlertDescription>
                                Chemistry failed — raise Purchase Return or get Waiver.
                              </AlertDescription>
                            </Alert>
                          )}

                          <div className="flex justify-end pt-2">
                            <Button
                              size="sm"
                              disabled={verifyMtcMutation.isPending || !((line as any).id)}
                              onClick={() => {
                                const actuals = {
                                  chemC: line.chemC, chemMn: line.chemMn, chemSi: line.chemSi,
                                  chemS: line.chemS, chemP: line.chemP, chemCr: line.chemCr,
                                  chemNi: line.chemNi, chemMo: line.chemMo, chemV: line.chemV,
                                  chemCu: line.chemCu, chemAl: line.chemAl, chemB: line.chemB
                                };
                                verifyMtcMutation.mutate({ 
                                  grnId: selectedGRN?.id || "", 
                                  lineId: (line as any).id || "", 
                                  actuals 
                                });
                              }}
                              data-testid={`button-verify-mtc-${index}`}
                            >
                              {verifyMtcMutation.isPending ? "Verifying..." : "Verify MTC"}
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ grn: formData, lines: formLines })}
              disabled={!formData.grnNumber || !formData.plantId || !formData.supplierId || !formData.warehouseId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create GRN"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit GRN</DialogTitle>
            <DialogDescription>Update GRN header details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-grnNumber">GRN Number *</Label>
                <Input
                  id="edit-grnNumber"
                  value={formData.grnNumber}
                  onChange={(e) => setFormData({ ...formData, grnNumber: e.target.value })}
                  data-testid="input-edit-grn-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-supplierInvoiceNumber">Supplier Invoice</Label>
                <Input
                  id="edit-supplierInvoiceNumber"
                  value={formData.supplierInvoiceNumber}
                  onChange={(e) => setFormData({ ...formData, supplierInvoiceNumber: e.target.value })}
                  data-testid="input-edit-invoice-number"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-vehicleNumber">Vehicle Number</Label>
                <Input
                  id="edit-vehicleNumber"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  data-testid="input-edit-vehicle-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-lrNumber">LR Number</Label>
                <Input
                  id="edit-lrNumber"
                  value={formData.lrNumber}
                  onChange={(e) => setFormData({ ...formData, lrNumber: e.target.value })}
                  data-testid="input-edit-lr-number"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-remarks">Remarks</Label>
              <Textarea
                id="edit-remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                data-testid="input-edit-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-edit-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => selectedGRN && updateMutation.mutate({ id: selectedGRN.id, data: formData })}
              disabled={!formData.grnNumber || updateMutation.isPending}
              data-testid="button-edit-save"
            >
              {updateMutation.isPending ? "Updating..." : "Update GRN"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>GRN: {selectedGRN?.grnNumber}</DialogTitle>
            <DialogDescription>View goods receipt details with heat traceability</DialogDescription>
          </DialogHeader>
          {selectedGRN && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">GRN Number</Label>
                  <p className="font-mono font-medium">{selectedGRN.grnNumber}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div>{getStatusBadge(selectedGRN.status)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">QC Status</Label>
                  <div>{getQCStatusBadge(selectedGRN.qcStatus)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">GRN Date</Label>
                  <p>{selectedGRN.grnDate ? format(new Date(selectedGRN.grnDate), "dd-MMM-yyyy") : "-"}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Supplier</Label>
                  <p>{suppliers.find(s => s.id === selectedGRN.supplierId)?.partyName || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Warehouse</Label>
                  <p>{warehouses?.find(w => w.id === selectedGRN.warehouseId)?.warehouseName || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Purchase Order</Label>
                  <p className="text-blue-600 dark:text-blue-400">
                    {purchaseOrders?.find(po => po.id === selectedGRN.purchaseOrderId)?.poNumber || "-"}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Plant</Label>
                  <p>{plants?.find(p => p.id === selectedGRN.plantId)?.plantName || "-"}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Supplier Invoice</Label>
                  <p>{selectedGRN.supplierInvoiceNumber || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Invoice Date</Label>
                  <p>{selectedGRN.supplierInvoiceDate ? format(new Date(selectedGRN.supplierInvoiceDate), "dd-MMM-yyyy") : "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Vehicle Number</Label>
                  <p>{selectedGRN.vehicleNumber || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">LR Number</Label>
                  <p>{selectedGRN.lrNumber || "-"}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-md">
                <div>
                  <Label className="text-xs text-muted-foreground">Subtotal</Label>
                  <p className="font-mono font-medium">₹{parseFloat(selectedGRN.subtotal || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Freight</Label>
                  <p className="font-mono">₹{parseFloat(selectedGRN.freightAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">GST</Label>
                  <p className="font-mono">₹{(parseFloat(selectedGRN.cgstAmount || "0") + parseFloat(selectedGRN.sgstAmount || "0") + parseFloat(selectedGRN.igstAmount || "0")).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Amount</Label>
                  <p className="font-mono font-bold text-lg">₹{parseFloat(selectedGRN.totalAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
              </div>

              {selectedGRN.remarks && (
                <div>
                  <Label className="text-xs text-muted-foreground">Remarks</Label>
                  <p className="text-sm">{selectedGRN.remarks}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">GRN Lines (Heat Traceability)</Label>
                  <div className="flex items-center gap-2">
                    {selectedGRN.status === "POSTED" && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handlePrintTags(selectedGRN)}>
                          <Printer className="w-4 h-4 mr-2" />
                          Print UIN Tags
                        </Button>
                        {selectedGRN.lines?.some(line => {
                          const hn = heatNumbers?.find(h => h.grnId === selectedGRN.id && h.heatNumber === line.heatNumber && h.uin === line.uin);
                          return hn?.barMarkingStatus === "PENDING";
                        }) && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-amber-600 border-amber-200"
                            onClick={() => {
                              const name = prompt("Enter your name to mark all bars:");
                              if (name) markAllBarsMutation.mutate({ grnId: selectedGRN.id, markedBy: name });
                            }}
                          >
                            Mark All Bars
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                {selectedGRN.lines && selectedGRN.lines.length > 0 ? (
                  <Table className="mt-2">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Line #</TableHead>
                        <TableHead>UIN</TableHead>
                        <TableHead>Marking</TableHead>
                        <TableHead>Heat Number</TableHead>
                        <TableHead>Supplier Heat</TableHead>
                        <TableHead>Material Grade</TableHead>
                        <TableHead className="text-right">DC Qty</TableHead>
                        <TableHead className="text-right">Received</TableHead>
                        <TableHead className="text-right">Accepted</TableHead>
                        <TableHead className="text-right">Rejected</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Bars</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>QC Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedGRN.lines.map(line => {
                        const hn = heatNumbers?.find(h => h.grnId === selectedGRN.id && h.heatNumber === line.heatNumber && h.uin === line.uin);
                        return (
                          <TableRow key={line.id}>
                            <TableCell>{line.lineNumber}</TableCell>
                            <TableCell>
                              {line.uin ? (
                                <div className="flex items-center gap-1">
                                  <Badge variant="outline" className="font-mono">{line.uin}</Badge>
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(line.uin!)}>
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                              ) : "—"}
                            </TableCell>
                            <TableCell>
                              {hn ? (
                                <BarMarkingStatusBadge 
                                  status={hn.barMarkingStatus} 
                                  markedBy={hn.barMarkedBy} 
                                  markedAt={hn.barMarkedAt} 
                                />
                              ) : "—"}
                            </TableCell>
                            <TableCell className="font-mono font-medium text-blue-600 dark:text-blue-400">{line.heatNumber}</TableCell>
                            <TableCell>{line.supplierHeatNumber || "-"}</TableCell>
                            <TableCell>
                              {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                            </TableCell>
                            <TableCell className="text-right font-mono">{line.dcQuantity || "-"}</TableCell>
                            <TableCell className="text-right font-mono">{line.receivedQuantity}</TableCell>
                            <TableCell className="text-right font-mono text-green-600">{line.acceptedQuantity || line.receivedQuantity}</TableCell>
                            <TableCell className="text-right font-mono text-red-600">{line.rejectedQuantity || 0}</TableCell>
                            <TableCell>{line.uom}</TableCell>
                            <TableCell>
                              {line.numberOfBars ? `${line.numberOfBars} x ${line.barSize || ""}` : "-"}
                            </TableCell>
                            <TableCell>
                              {storageLocations?.find(loc => loc.id === line.locationId)?.locationCode || "-"}
                            </TableCell>
                            <TableCell>{getQCStatusBadge(line.qcStatus)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground mt-2">No lines added</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isMarkBarsOpen} onOpenChange={setIsMarkBarsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Bar Marking</DialogTitle>
            <DialogDescription>
              Confirm that UIN <strong>{selectedLineForMarking?.uin}</strong> has been painted on all <strong>{selectedLineForMarking?.numberOfBars || "?"}</strong> bar ends for Heat <strong>{selectedLineForMarking?.heatNumber}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label>Marked by</Label>
              <Input 
                placeholder="Enter your name" 
                value={markedBy} 
                onChange={(e) => setMarkedBy(e.target.value)}
                data-testid="input-marked-by"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMarkBarsOpen(false)}>Cancel</Button>
            <Button 
              disabled={!markedBy || markBarsMutation.isPending}
              onClick={() => {
                const hn = heatNumbers?.find(h => h.grnId === selectedGRN?.id && h.heatNumber === selectedLineForMarking?.heatNumber && h.uin === selectedLineForMarking?.uin);
                if (hn) {
                  markBarsMutation.mutate({ heatNumberId: hn.id, markedBy });
                }
              }}
            >
              {markBarsMutation.isPending ? "Confirming..." : "Confirm Marking Done"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setIsCreateOpen(true)}
            data-testid="mobile-fab-create-grn"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
