import { usePermissions } from "@/hooks/use-permissions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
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
  Plus,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  FileWarning,
  Search as SearchIcon,
  FileCheck,
  XCircle,
  Pencil,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import type { NonConformanceReport, Product, Party, HeatNumber } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPEN", label: "Open" },
  { value: "INVESTIGATING", label: "Investigating" },
  { value: "DISPOSITION", label: "Disposition" },
  { value: "CLOSED", label: "Closed" },
];

const ncrTypeOptions = [
  { value: "INTERNAL", label: "Internal" },
  { value: "SUPPLIER", label: "Supplier" },
  { value: "CUSTOMER", label: "Customer" },
];

const severityOptions = [
  { value: "MINOR", label: "Minor" },
  { value: "MAJOR", label: "Major" },
  { value: "CRITICAL", label: "Critical" },
];

const dispositionOptions = [
  { value: "USE_AS_IS", label: "Use As Is" },
  { value: "REWORK", label: "Rework" },
  { value: "SCRAP", label: "Scrap" },
  { value: "RETURN", label: "Return to Supplier" },
  { value: "CONCESSION", label: "Concession" },
];

const sourceTypeOptions = [
  { value: "INSPECTION", label: "Inspection" },
  { value: "PRODUCTION", label: "Production" },
  { value: "CUSTOMER_COMPLAINT", label: "Customer Complaint" },
];

const defectCategoryOptions = [
  { value: "DIMENSIONAL", label: "Dimensional" },
  { value: "SURFACE", label: "Surface" },
  { value: "MATERIAL", label: "Material" },
  { value: "PROCESS", label: "Process" },
];

const emptyNCR = {
  ncrNumber: "",
  ncrDate: "",
  ncrType: "",
  sourceType: "",
  productId: "",
  heatNumberId: "",
  supplierId: "",
  customerId: "",
  quantityAffected: "",
  defectDescription: "",
  defectCategory: "",
  severity: "",
  disposition: "",
  rootCause: "",
  correctiveAction: "",
  preventiveAction: "",
  costOfQuality: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPEN":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Open</Badge>;
    case "INVESTIGATING":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Investigating</Badge>;
    case "DISPOSITION":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Disposition</Badge>;
    case "CLOSED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Closed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getSeverityBadge(severity: string | null) {
  switch (severity) {
    case "MINOR":
      return <Badge variant="secondary" data-testid={`severity-${severity}`}>Minor</Badge>;
    case "MAJOR":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`severity-${severity}`}>Major</Badge>;
    case "CRITICAL":
      return <Badge variant="destructive" data-testid={`severity-${severity}`}>Critical</Badge>;
    default:
      return <Badge variant="outline" data-testid={`severity-${severity}`}>{severity}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "INTERNAL":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">Internal</Badge>;
    case "SUPPLIER":
      return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800">Supplier</Badge>;
    case "CUSTOMER":
      return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800">Customer</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function NCRPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedNCR, setSelectedNCR] = useState<NonConformanceReport | null>(null);
  const [formData, setFormData] = useState(emptyNCR);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [ncrDate, setNcrDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: ncrs, isLoading, refetch } = useQuery<NonConformanceReport[]>({
    queryKey: ["/api/qms/ncr"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];
  const customers = parties?.filter(p => p.isCustomer) || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyNCR) => {
      const res = await apiRequest("POST", "/api/qms/ncr", {
        ...data,
        ncrDate: ncrDate ? format(ncrDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        quantityAffected: data.quantityAffected ? parseFloat(data.quantityAffected) : null,
        costOfQuality: data.costOfQuality ? parseFloat(data.costOfQuality) : null,
        productId: data.productId || null,
        heatNumberId: data.heatNumberId || null,
        supplierId: data.supplierId || null,
        customerId: data.customerId || null,
        disposition: data.disposition || null,
        rootCause: data.rootCause || null,
        correctiveAction: data.correctiveAction || null,
        preventiveAction: data.preventiveAction || null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/ncr"] });
      setIsCreateOpen(false);
      setFormData(emptyNCR);
      setNcrDate(undefined);
      toast({ title: "NCR created", description: "The Non-Conformance Report has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create NCR", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, disposition, closedBy }: { id: string; status: string; disposition?: string; closedBy?: string }) => {
      await apiRequest("PATCH", `/api/qms/ncr/${id}/status`, { status, disposition, closedBy });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/ncr"] });
      setIsEditOpen(false);
      setSelectedNCR(null);
      toast({ title: "Status updated", description: "The NCR status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyNCR> }) => {
      await apiRequest("PATCH", `/api/qms/ncr/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/ncr"] });
      setIsEditOpen(false);
      setSelectedNCR(null);
      toast({ title: "NCR updated", description: "The Non-Conformance Report has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update NCR", variant: "destructive" });
    },
  });

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const handleEdit = (ncr: NonConformanceReport) => {
    setSelectedNCR(ncr);
    setFormData({
      ncrNumber: ncr.ncrNumber || "",
      ncrDate: ncr.ncrDate || "",
      ncrType: ncr.ncrType || "",
      sourceType: ncr.sourceType || "",
      productId: ncr.productId || "",
      heatNumberId: ncr.heatNumberId || "",
      supplierId: ncr.supplierId || "",
      customerId: ncr.customerId || "",
      quantityAffected: ncr.quantityAffected || "",
      defectDescription: ncr.defectDescription || "",
      defectCategory: ncr.defectCategory || "",
      severity: ncr.severity || "",
      disposition: ncr.disposition || "",
      rootCause: ncr.rootCause || "",
      correctiveAction: ncr.correctiveAction || "",
      preventiveAction: ncr.preventiveAction || "",
      costOfQuality: ncr.costOfQuality || "",
    });
    setIsEditOpen(true);
  };

  const filteredNCRs = ncrs?.filter(ncr => {
    const matchesSearch = 
      ncr.ncrNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ncr.defectDescription?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || ncr.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const product = products?.find(p => p.id === id);
    return product ? product.partNumber : "-";
  };

  const getPartyName = (id: string | null) => {
    if (!id) return "-";
    const party = parties?.find(p => p.id === id);
    return party ? party.shortName || party.partyName : "-";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Non-Conformance Reports</h1>
          <p className="text-muted-foreground">Track and manage quality non-conformances and corrective actions</p>
        </div>
        {hasPermission("NCR", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-ncr">
  
          <Plus className="w-4 h-4 mr-2" />
          New NCR
        </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search NCRs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-ncr"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredNCRs.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <FileWarning className="w-14 h-14 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-foreground mb-1">No NCRs raised</p>
              <p className="text-sm mb-4 max-w-xs mx-auto">NCRs are created from failed quality inspections or incoming material issues.</p>
              <Link href="/inspections">
                <Button variant="outline" size="sm" data-testid="button-empty-view-inspections">
                  View Inspections <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          ) : isMobile ? (
            <div className="-mx-6" data-testid="mobile-list-ncr">
              {filteredNCRs.map((ncr) => (
                <div
                  key={ncr.id}
                  className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                  onClick={() => { setSelectedNCR(ncr); setIsEditOpen(true); }}
                  data-testid={`card-ncr-${ncr.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[15px] font-medium text-foreground">{ncr.ncrNumber}</span>
                      {getSeverityBadge(ncr.severity)}
                      {getStatusBadge(ncr.status)}
                    </div>
                    <p className="text-[13px] text-muted-foreground truncate">{ncr.defectDescription || getProductName(ncr.productId) || "—"}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                      {getTypeBadge(ncr.ncrType)}
                      {ncr.ncrDate && <span className="text-[12px] text-muted-foreground">{format(new Date(ncr.ncrDate), "dd MMM yy")}</span>}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <Table data-testid="table-ncr">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>NCR Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNCRs.map((ncr) => (
                  <Collapsible key={ncr.id} asChild open={expandedRows.has(ncr.id)}>
                    <>
                      <TableRow data-testid={`row-ncr-${ncr.id}`}>
                        <TableCell>
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleRow(ncr.id)}
                              data-testid={`button-expand-${ncr.id}`}
                            >
                              {expandedRows.has(ncr.id) ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`text-ncr-number-${ncr.id}`}>
                          {ncr.ncrNumber}
                        </TableCell>
                        <TableCell>
                          {ncr.ncrDate ? format(new Date(ncr.ncrDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>{getTypeBadge(ncr.ncrType)}</TableCell>
                        <TableCell>{getProductName(ncr.productId)}</TableCell>
                        <TableCell>{getSeverityBadge(ncr.severity)}</TableCell>
                        <TableCell>{getStatusBadge(ncr.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(ncr)}
                              title="Edit NCR"
                              data-testid={`button-edit-${ncr.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            {ncr.status === "OPEN" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => statusMutation.mutate({ id: ncr.id, status: "INVESTIGATING" })}
                                title="Start Investigation"
                                data-testid={`button-investigate-${ncr.id}`}
                              >
                                <SearchIcon className="w-4 h-4" />
                              </Button>
                            )}
                            {ncr.status === "INVESTIGATING" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => statusMutation.mutate({ 
                                  id: ncr.id, 
                                  status: "DISPOSITION",
                                  disposition: ncr.disposition || "USE_AS_IS"
                                })}
                                title="Move to Disposition"
                                data-testid={`button-disposition-${ncr.id}`}
                              >
                                <FileCheck className="w-4 h-4" />
                              </Button>
                            )}
                            {ncr.status === "DISPOSITION" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-green-600"
                                onClick={() => statusMutation.mutate({ 
                                  id: ncr.id, 
                                  status: "CLOSED",
                                  closedBy: "QMS Admin"
                                })}
                                title="Close NCR"
                                data-testid={`button-close-${ncr.id}`}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                      <CollapsibleContent asChild>
                        <TableRow className="bg-muted/30">
                          <TableCell colSpan={8}>
                            <div className="p-4 space-y-4">
                              {(ncr.status === "OPEN" || ncr.status === "INVESTIGATING") && (
                                <div className="flex items-center justify-between gap-4 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="font-semibold text-primary">What's Next</span>
                                    <span className="text-muted-foreground">
                                      {ncr.status === "OPEN" && "NCR is open — investigate the root cause and initiate a CAPA."}
                                      {ncr.status === "INVESTIGATING" && "Investigation in progress — record your CAPA actions."}
                                    </span>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <Link href="/qms/capa">
                                      <Button size="sm" data-testid={`button-create-capa-${ncr.id}`}>
                                        Create CAPA <ArrowRight className="ml-1 h-3 w-3" />
                                      </Button>
                                    </Link>
                                  </div>
                                </div>
                              )}
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                  <span className="text-sm text-muted-foreground">Source</span>
                                  <p className="font-medium">{ncr.sourceType || "-"}</p>
                                </div>
                                <div>
                                  <span className="text-sm text-muted-foreground">Defect Category</span>
                                  <p className="font-medium">{ncr.defectCategory || "-"}</p>
                                </div>
                                <div>
                                  <span className="text-sm text-muted-foreground">Quantity Affected</span>
                                  <p className="font-medium">{ncr.quantityAffected || "-"}</p>
                                </div>
                                <div>
                                  <span className="text-sm text-muted-foreground">Cost of Quality</span>
                                  <p className="font-medium">{ncr.costOfQuality ? `₹${ncr.costOfQuality}` : "-"}</p>
                                </div>
                              </div>
                              <div>
                                <span className="text-sm text-muted-foreground">Defect Description</span>
                                <p className="mt-1">{ncr.defectDescription}</p>
                              </div>
                              {ncr.disposition && (
                                <div>
                                  <span className="text-sm text-muted-foreground">Disposition</span>
                                  <p className="mt-1 font-medium">
                                    <Badge variant="outline">{ncr.disposition.replace(/_/g, " ")}</Badge>
                                  </p>
                                </div>
                              )}
                              {ncr.rootCause && (
                                <div>
                                  <span className="text-sm text-muted-foreground">Root Cause</span>
                                  <p className="mt-1">{ncr.rootCause}</p>
                                </div>
                              )}
                              {ncr.correctiveAction && (
                                <div>
                                  <span className="text-sm text-muted-foreground">Corrective Action</span>
                                  <p className="mt-1">{ncr.correctiveAction}</p>
                                </div>
                              )}
                              {ncr.preventiveAction && (
                                <div>
                                  <span className="text-sm text-muted-foreground">Preventive Action</span>
                                  <p className="mt-1">{ncr.preventiveAction}</p>
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      </CollapsibleContent>
                    </>
                  </Collapsible>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Create Non-Conformance Report</DialogTitle>
            <DialogDescription>Document a quality non-conformance for investigation and corrective action.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="grid grid-cols-2 gap-4 p-1">
              <div className="space-y-2">
                <Label htmlFor="ncrNumber">NCR Number *</Label>
                <Input
                  id="ncrNumber"
                  value={formData.ncrNumber}
                  onChange={(e) => setFormData({ ...formData, ncrNumber: e.target.value })}
                  placeholder="NCR-2024-001"
                  data-testid="input-ncr-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ncrDate">NCR Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !ncrDate && "text-muted-foreground")}
                      data-testid="button-ncr-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {ncrDate ? format(ncrDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={ncrDate}
                      onSelect={setNcrDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ncrType">NCR Type *</Label>
                <Select
                  value={formData.ncrType}
                  onValueChange={(value) => setFormData({ ...formData, ncrType: value })}
                >
                  <SelectTrigger data-testid="select-ncr-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ncrTypeOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="severity">Severity *</Label>
                <Select
                  value={formData.severity}
                  onValueChange={(value) => setFormData({ ...formData, severity: value })}
                >
                  <SelectTrigger data-testid="select-severity">
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    {severityOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sourceType">Source Type</Label>
                <Select
                  value={formData.sourceType}
                  onValueChange={(value) => setFormData({ ...formData, sourceType: value })}
                >
                  <SelectTrigger data-testid="select-source-type">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {sourceTypeOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="defectCategory">Defect Category</Label>
                <Select
                  value={formData.defectCategory}
                  onValueChange={(value) => setFormData({ ...formData, defectCategory: value })}
                >
                  <SelectTrigger data-testid="select-defect-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {defectCategoryOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="productId">Product</Label>
                <Select
                  value={formData.productId}
                  onValueChange={(value) => setFormData({ ...formData, productId: value })}
                >
                  <SelectTrigger data-testid="select-product">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products?.map(product => (
                      <SelectItem key={product.id} value={product.id}>{product.partNumber} - {product.partName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="heatNumberId">Heat Number</Label>
                <Select
                  value={formData.heatNumberId}
                  onValueChange={(value) => setFormData({ ...formData, heatNumberId: value })}
                >
                  <SelectTrigger data-testid="select-heat-number">
                    <SelectValue placeholder="Select heat number" />
                  </SelectTrigger>
                  <SelectContent>
                    {heatNumbers?.map(heat => (
                      <SelectItem key={heat.id} value={heat.id}>{heat.heatNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formData.ncrType === "SUPPLIER" && (
                <div className="space-y-2">
                  <Label htmlFor="supplierId">Supplier</Label>
                  <Select
                    value={formData.supplierId}
                    onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
                  >
                    <SelectTrigger data-testid="select-supplier">
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.id}>{supplier.partyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {formData.ncrType === "CUSTOMER" && (
                <div className="space-y-2">
                  <Label htmlFor="customerId">Customer</Label>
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
              )}
              <div className="space-y-2">
                <Label htmlFor="quantityAffected">Quantity Affected</Label>
                <Input
                  id="quantityAffected"
                  type="number"
                  value={formData.quantityAffected}
                  onChange={(e) => setFormData({ ...formData, quantityAffected: e.target.value })}
                  placeholder="0"
                  data-testid="input-quantity-affected"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="costOfQuality">Cost of Quality (₹)</Label>
                <Input
                  id="costOfQuality"
                  type="number"
                  value={formData.costOfQuality}
                  onChange={(e) => setFormData({ ...formData, costOfQuality: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-cost-of-quality"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="defectDescription">Defect Description *</Label>
                <Textarea
                  id="defectDescription"
                  value={formData.defectDescription}
                  onChange={(e) => setFormData({ ...formData, defectDescription: e.target.value })}
                  placeholder="Describe the non-conformance in detail..."
                  rows={3}
                  data-testid="input-defect-description"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="rootCause">Root Cause</Label>
                <Textarea
                  id="rootCause"
                  value={formData.rootCause}
                  onChange={(e) => setFormData({ ...formData, rootCause: e.target.value })}
                  placeholder="Identified root cause..."
                  rows={2}
                  data-testid="input-root-cause"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="correctiveAction">Corrective Action</Label>
                <Textarea
                  id="correctiveAction"
                  value={formData.correctiveAction}
                  onChange={(e) => setFormData({ ...formData, correctiveAction: e.target.value })}
                  placeholder="Corrective actions to address the issue..."
                  rows={2}
                  data-testid="input-corrective-action"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="preventiveAction">Preventive Action</Label>
                <Textarea
                  id="preventiveAction"
                  value={formData.preventiveAction}
                  onChange={(e) => setFormData({ ...formData, preventiveAction: e.target.value })}
                  placeholder="Preventive actions to avoid recurrence..."
                  rows={2}
                  data-testid="input-preventive-action"
                />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">Cancel</Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.ncrNumber || !formData.ncrType || !formData.severity || !formData.defectDescription}
              data-testid="button-submit-ncr"
            >
              {createMutation.isPending ? "Creating..." : "Create NCR"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Non-Conformance Report</DialogTitle>
            <DialogDescription>Update NCR details and add investigation findings.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="grid grid-cols-2 gap-4 p-1">
              <div className="space-y-2">
                <Label htmlFor="editDisposition">Disposition</Label>
                <Select
                  value={formData.disposition}
                  onValueChange={(value) => setFormData({ ...formData, disposition: value })}
                >
                  <SelectTrigger data-testid="select-edit-disposition">
                    <SelectValue placeholder="Select disposition" />
                  </SelectTrigger>
                  <SelectContent>
                    {dispositionOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCostOfQuality">Cost of Quality (₹)</Label>
                <Input
                  id="editCostOfQuality"
                  type="number"
                  value={formData.costOfQuality}
                  onChange={(e) => setFormData({ ...formData, costOfQuality: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-edit-cost-of-quality"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="editRootCause">Root Cause</Label>
                <Textarea
                  id="editRootCause"
                  value={formData.rootCause}
                  onChange={(e) => setFormData({ ...formData, rootCause: e.target.value })}
                  placeholder="Identified root cause..."
                  rows={2}
                  data-testid="input-edit-root-cause"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="editCorrectiveAction">Corrective Action</Label>
                <Textarea
                  id="editCorrectiveAction"
                  value={formData.correctiveAction}
                  onChange={(e) => setFormData({ ...formData, correctiveAction: e.target.value })}
                  placeholder="Corrective actions to address the issue..."
                  rows={2}
                  data-testid="input-edit-corrective-action"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="editPreventiveAction">Preventive Action</Label>
                <Textarea
                  id="editPreventiveAction"
                  value={formData.preventiveAction}
                  onChange={(e) => setFormData({ ...formData, preventiveAction: e.target.value })}
                  placeholder="Preventive actions to avoid recurrence..."
                  rows={2}
                  data-testid="input-edit-preventive-action"
                />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-cancel-edit">Cancel</Button>
            <Button
              onClick={() => selectedNCR && updateMutation.mutate({ id: selectedNCR.id, data: {
                disposition: formData.disposition || undefined,
                rootCause: formData.rootCause || undefined,
                correctiveAction: formData.correctiveAction || undefined,
                preventiveAction: formData.preventiveAction || undefined,
                costOfQuality: formData.costOfQuality || undefined,
              }})}
              disabled={updateMutation.isPending}
              data-testid="button-save-ncr"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
