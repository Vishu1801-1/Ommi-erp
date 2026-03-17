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
  ClipboardCheck,
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import type { InspectionRequest, InspectionResult, Product, Party, HeatNumber, MaterialGrade } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type InspectionWithResults = InspectionRequest & { results?: InspectionResult[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const inspectionTypeOptions = [
  { value: "INCOMING", label: "Incoming" },
  { value: "IN_PROCESS", label: "In-Process" },
  { value: "FINAL", label: "Final" },
];

const sourceTypeOptions = [
  { value: "GRN", label: "Goods Receipt" },
  { value: "WORK_ORDER", label: "Work Order" },
  { value: "DISPATCH", label: "Dispatch" },
];

const parameterTypeOptions = [
  { value: "DIMENSION", label: "Dimension" },
  { value: "CHEMISTRY", label: "Chemistry" },
  { value: "MECHANICAL", label: "Mechanical" },
  { value: "VISUAL", label: "Visual" },
];

const emptyInspection = {
  inspectionNumber: "",
  inspectionType: "",
  sourceType: "",
  sourceId: "",
  sourceNumber: "",
  productId: "",
  heatNumberId: "",
  materialGradeId: "",
  quantity: "",
  sampleSize: "",
  requestDate: "",
  remarks: "",
};

const emptyResult = {
  parameterName: "",
  parameterType: "",
  specification: "",
  lowerLimit: "",
  upperLimit: "",
  nominal: "",
  actualValue: "",
  uom: "",
  result: "PASS",
  remarks: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Pending</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getResultBadge(result: string | null) {
  switch (result) {
    case "PASS":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`result-${result}`}>Pass</Badge>;
    case "FAIL":
      return <Badge variant="destructive" data-testid={`result-${result}`}>Fail</Badge>;
    case "CONDITIONAL":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`result-${result}`}>Conditional</Badge>;
    default:
      return result ? <Badge variant="outline" data-testid={`result-${result}`}>{result}</Badge> : <span className="text-muted-foreground">-</span>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "INCOMING":
      return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800">Incoming</Badge>;
    case "IN_PROCESS":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800">In-Process</Badge>;
    case "FINAL":
      return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800">Final</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function InspectionsPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAddResultOpen, setIsAddResultOpen] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState<InspectionWithResults | null>(null);
  const [formData, setFormData] = useState(emptyInspection);
  const [resultFormData, setResultFormData] = useState(emptyResult);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [requestDate, setRequestDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: inspections, isLoading, refetch } = useQuery<InspectionRequest[]>({
    queryKey: ["/api/qms/inspections"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyInspection) => {
      const res = await apiRequest("POST", "/api/qms/inspections", {
        ...data,
        requestDate: requestDate ? format(requestDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        quantity: data.quantity ? parseFloat(data.quantity) : null,
        sampleSize: data.sampleSize ? parseInt(data.sampleSize) : null,
        productId: data.productId || null,
        heatNumberId: data.heatNumberId || null,
        materialGradeId: data.materialGradeId || null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/inspections"] });
      setIsCreateOpen(false);
      setFormData(emptyInspection);
      setRequestDate(undefined);
      toast({ title: "Inspection created", description: "The inspection request has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create inspection", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, result }: { id: string; status: string; result?: string }) => {
      const response = await apiRequest("PATCH", `/api/qms/inspections/${id}/status`, { status, result });
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/inspections"] });
      toast({
        title: "Status updated",
        description: data?.autoCreatedNcrId
          ? "The inspection status was updated and an NCR was opened for the failed result."
          : "The inspection status has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const addResultMutation = useMutation({
    mutationFn: async ({ inspectionId, data }: { inspectionId: string; data: typeof emptyResult }) => {
      await apiRequest("POST", `/api/qms/inspections/${inspectionId}/results`, {
        ...data,
        lowerLimit: data.lowerLimit || null,
        upperLimit: data.upperLimit || null,
        nominal: data.nominal || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/inspections"] });
      setIsAddResultOpen(false);
      setResultFormData(emptyResult);
      toast({ title: "Result added", description: "The inspection result has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to add result", variant: "destructive" });
    },
  });

  const toggleRow = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      try {
        const res = await fetch(`/api/qms/inspections/${id}`);
        if (res.ok) {
          const data = await res.json();
          setSelectedInspection(data);
        }
      } catch {
        console.error("Failed to fetch inspection details");
      }
    }
    setExpandedRows(newExpanded);
  };

  const filteredInspections = inspections?.filter(insp => {
    const matchesSearch = 
      insp.inspectionNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      insp.sourceNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || insp.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const product = products?.find(p => p.id === id);
    return product ? product.partNumber : "-";
  };

  const getHeatNumber = (id: string | null) => {
    if (!id) return "-";
    const heat = heatNumbers?.find(h => h.id === id);
    return heat ? heat.heatNumber : "-";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Inspection Requests</h1>
          <p className="text-muted-foreground">Manage quality inspections for incoming, in-process, and final products</p>
        </div>
        {hasPermission("INSPECTIONS", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-inspection">
  
          <Plus className="w-4 h-4 mr-2" />
          New Inspection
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
                  placeholder="Search inspections..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-inspection"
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
          ) : filteredInspections.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ShieldCheck className="w-14 h-14 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-foreground mb-1">No inspections yet</p>
              <p className="text-sm mb-4 max-w-xs mx-auto">Inspections are created from goods receipts and production quality checks.</p>
              <Link href="/wms/goods-receipt">
                <Button variant="outline" size="sm" data-testid="button-empty-view-grns">
                  View GRNs <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          ) : isMobile ? (
            <div className="-mx-6" data-testid="mobile-list-inspections">
              {filteredInspections.map((inspection) => (
                <div
                  key={inspection.id}
                  className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                  onClick={() => { setSelectedInspection(inspection as any); setIsAddResultOpen(true); }}
                  data-testid={`card-inspection-${inspection.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[15px] font-medium text-foreground">{inspection.inspectionNumber}</span>
                      {getStatusBadge(inspection.status)}
                    </div>
                    <p className="text-[13px] text-muted-foreground truncate">{getProductName(inspection.productId) || "—"}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                      <span className="text-[12px] text-muted-foreground">{getTypeBadge(inspection.inspectionType)}</span>
                      {inspection.requestDate && <span className="text-[12px] text-muted-foreground">{format(new Date(inspection.requestDate), "dd MMM yy")}</span>}
                      {inspection.result && getResultBadge(inspection.result)}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <Table data-testid="table-inspections">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Inspection #</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Heat Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInspections.map((inspection) => (
                  <Collapsible key={inspection.id} asChild open={expandedRows.has(inspection.id)}>
                    <>
                      <TableRow data-testid={`row-inspection-${inspection.id}`}>
                        <TableCell>
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => toggleRow(inspection.id)}
                              data-testid={`button-expand-${inspection.id}`}
                            >
                              {expandedRows.has(inspection.id) ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`text-inspection-number-${inspection.id}`}>
                          {inspection.inspectionNumber}
                        </TableCell>
                        <TableCell>{getTypeBadge(inspection.inspectionType)}</TableCell>
                        <TableCell>
                          <span className="text-sm">
                            {inspection.sourceType}: {inspection.sourceNumber || "-"}
                          </span>
                        </TableCell>
                        <TableCell>{getProductName(inspection.productId)}</TableCell>
                        <TableCell>{getHeatNumber(inspection.heatNumberId)}</TableCell>
                        <TableCell>{getStatusBadge(inspection.status)}</TableCell>
                        <TableCell>{getResultBadge(inspection.result)}</TableCell>
                        <TableCell>
                          {inspection.requestDate ? format(new Date(inspection.requestDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {inspection.status === "PENDING" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => statusMutation.mutate({ id: inspection.id, status: "IN_PROGRESS" })}
                                title="Start Inspection"
                                data-testid={`button-start-${inspection.id}`}
                              >
                                <Play className="w-4 h-4" />
                              </Button>
                            )}
                            {inspection.status === "IN_PROGRESS" && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setSelectedInspection(inspection);
                                    setIsAddResultOpen(true);
                                  }}
                                  title="Add Result"
                                  data-testid={`button-add-result-${inspection.id}`}
                                >
                                  <Plus className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-green-600"
                                  onClick={() => statusMutation.mutate({ id: inspection.id, status: "COMPLETED", result: "PASS" })}
                                  title="Mark as Pass"
                                  data-testid={`button-pass-${inspection.id}`}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-yellow-600"
                                  onClick={() => statusMutation.mutate({ id: inspection.id, status: "COMPLETED", result: "CONDITIONAL" })}
                                  title="Mark as Conditional"
                                  data-testid={`button-conditional-${inspection.id}`}
                                >
                                  <AlertTriangle className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-600"
                                  onClick={() => statusMutation.mutate({ id: inspection.id, status: "COMPLETED", result: "FAIL" })}
                                  title="Mark as Fail"
                                  data-testid={`button-fail-${inspection.id}`}
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                      <CollapsibleContent asChild>
                        <TableRow className="bg-muted/30">
                          <TableCell colSpan={10}>
                            <div className="p-4 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">Inspection Results</h4>
                                {inspection.status === "IN_PROGRESS" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedInspection(inspection);
                                      setIsAddResultOpen(true);
                                    }}
                                    data-testid={`button-add-result-inline-${inspection.id}`}
                                  >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add Result
                                  </Button>
                                )}
                              </div>
                              {selectedInspection?.id === inspection.id && selectedInspection.results?.length ? (
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Parameter</TableHead>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Specification</TableHead>
                                      <TableHead>Limits</TableHead>
                                      <TableHead>Actual</TableHead>
                                      <TableHead>Result</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {selectedInspection.results.map((result) => (
                                      <TableRow key={result.id}>
                                        <TableCell className="font-medium">{result.parameterName}</TableCell>
                                        <TableCell>{result.parameterType}</TableCell>
                                        <TableCell>{result.specification || "-"}</TableCell>
                                        <TableCell>
                                          {result.lowerLimit && result.upperLimit
                                            ? `${result.lowerLimit} - ${result.upperLimit}`
                                            : result.nominal
                                            ? `Nom: ${result.nominal}`
                                            : "-"}
                                        </TableCell>
                                        <TableCell>
                                          {result.actualValue} {result.uom}
                                        </TableCell>
                                        <TableCell>
                                          {result.result === "PASS" ? (
                                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Pass</Badge>
                                          ) : (
                                            <Badge variant="destructive">Fail</Badge>
                                          )}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              ) : (
                                <p className="text-sm text-muted-foreground">No results recorded yet</p>
                              )}
                              {inspection.remarks && (
                                <div className="text-sm">
                                  <span className="text-muted-foreground">Remarks: </span>
                                  {inspection.remarks}
                                </div>
                              )}
                              {inspection.status === "COMPLETED" && (
                                <div className="flex items-center justify-between gap-4 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className="font-semibold text-primary">What's Next</span>
                                    <span className="text-muted-foreground">
                                      Inspection complete — raise an NCR for any failed parameters, or confirm goods are in stock.
                                    </span>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <Link href="/ncr">
                                      <Button size="sm" data-testid={`button-create-ncr-${inspection.id}`}>
                                        Create NCR <ArrowRight className="ml-1 h-3 w-3" />
                                      </Button>
                                    </Link>
                                  </div>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Inspection Request</DialogTitle>
            <DialogDescription>Request a new quality inspection for incoming materials, in-process, or final products.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="grid grid-cols-2 gap-4 p-1">
              <div className="space-y-2">
                <Label htmlFor="inspectionNumber">Inspection Number *</Label>
                <Input
                  id="inspectionNumber"
                  value={formData.inspectionNumber}
                  onChange={(e) => setFormData({ ...formData, inspectionNumber: e.target.value })}
                  placeholder="INS-2024-001"
                  data-testid="input-inspection-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inspectionType">Inspection Type *</Label>
                <Select
                  value={formData.inspectionType}
                  onValueChange={(value) => setFormData({ ...formData, inspectionType: value })}
                >
                  <SelectTrigger data-testid="select-inspection-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {inspectionTypeOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sourceType">Source Type *</Label>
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
                <Label htmlFor="sourceNumber">Source Number</Label>
                <Input
                  id="sourceNumber"
                  value={formData.sourceNumber}
                  onChange={(e) => setFormData({ ...formData, sourceNumber: e.target.value })}
                  placeholder="GRN-2024-001"
                  data-testid="input-source-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requestDate">Request Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !requestDate && "text-muted-foreground")}
                      data-testid="button-request-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {requestDate ? format(requestDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={requestDate}
                      onSelect={setRequestDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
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
              <div className="space-y-2">
                <Label htmlFor="materialGradeId">Material Grade</Label>
                <Select
                  value={formData.materialGradeId}
                  onValueChange={(value) => setFormData({ ...formData, materialGradeId: value })}
                >
                  <SelectTrigger data-testid="select-material-grade">
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {materialGrades?.map(grade => (
                      <SelectItem key={grade.id} value={grade.id}>{grade.gradeCode} - {grade.gradeName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                  data-testid="input-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sampleSize">Sample Size</Label>
                <Input
                  id="sampleSize"
                  type="number"
                  value={formData.sampleSize}
                  onChange={(e) => setFormData({ ...formData, sampleSize: e.target.value })}
                  placeholder="0"
                  data-testid="input-sample-size"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea
                  id="remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="Additional notes..."
                  data-testid="input-remarks"
                />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">Cancel</Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.inspectionNumber || !formData.inspectionType || !formData.sourceType}
              data-testid="button-submit-inspection"
            >
              {createMutation.isPending ? "Creating..." : "Create Inspection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddResultOpen} onOpenChange={setIsAddResultOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Inspection Result</DialogTitle>
            <DialogDescription>Record a new inspection parameter result for {selectedInspection?.inspectionNumber}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="parameterName">Parameter Name *</Label>
              <Input
                id="parameterName"
                value={resultFormData.parameterName}
                onChange={(e) => setResultFormData({ ...resultFormData, parameterName: e.target.value })}
                placeholder="e.g., Outer Diameter"
                data-testid="input-parameter-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parameterType">Parameter Type *</Label>
              <Select
                value={resultFormData.parameterType}
                onValueChange={(value) => setResultFormData({ ...resultFormData, parameterType: value })}
              >
                <SelectTrigger data-testid="select-parameter-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {parameterTypeOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="specification">Specification</Label>
              <Input
                id="specification"
                value={resultFormData.specification}
                onChange={(e) => setResultFormData({ ...resultFormData, specification: e.target.value })}
                placeholder="e.g., IS 2062"
                data-testid="input-specification"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="uom">UOM</Label>
              <Input
                id="uom"
                value={resultFormData.uom}
                onChange={(e) => setResultFormData({ ...resultFormData, uom: e.target.value })}
                placeholder="e.g., mm"
                data-testid="input-uom"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lowerLimit">Lower Limit</Label>
              <Input
                id="lowerLimit"
                type="number"
                step="0.0001"
                value={resultFormData.lowerLimit}
                onChange={(e) => setResultFormData({ ...resultFormData, lowerLimit: e.target.value })}
                placeholder="0"
                data-testid="input-lower-limit"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="upperLimit">Upper Limit</Label>
              <Input
                id="upperLimit"
                type="number"
                step="0.0001"
                value={resultFormData.upperLimit}
                onChange={(e) => setResultFormData({ ...resultFormData, upperLimit: e.target.value })}
                placeholder="0"
                data-testid="input-upper-limit"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="actualValue">Actual Value *</Label>
              <Input
                id="actualValue"
                value={resultFormData.actualValue}
                onChange={(e) => setResultFormData({ ...resultFormData, actualValue: e.target.value })}
                placeholder="Measured value"
                data-testid="input-actual-value"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resultStatus">Result *</Label>
              <Select
                value={resultFormData.result}
                onValueChange={(value) => setResultFormData({ ...resultFormData, result: value })}
              >
                <SelectTrigger data-testid="select-result">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PASS">Pass</SelectItem>
                  <SelectItem value="FAIL">Fail</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="resultRemarks">Remarks</Label>
              <Textarea
                id="resultRemarks"
                value={resultFormData.remarks}
                onChange={(e) => setResultFormData({ ...resultFormData, remarks: e.target.value })}
                placeholder="Additional notes..."
                data-testid="input-result-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddResultOpen(false)} data-testid="button-cancel-result">Cancel</Button>
            <Button
              onClick={() => selectedInspection && addResultMutation.mutate({ inspectionId: selectedInspection.id, data: resultFormData })}
              disabled={addResultMutation.isPending || !resultFormData.parameterName || !resultFormData.parameterType || !resultFormData.actualValue}
              data-testid="button-submit-result"
            >
              {addResultMutation.isPending ? "Adding..." : "Add Result"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
