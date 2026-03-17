import { usePermissions } from "@/hooks/use-permissions";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
  FileText,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  ClipboardList,
  Send,
  Brain,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";
import type { PurchaseRequisition, PurchaseRequisitionLine, Plant, MaterialGrade } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type PRWithLines = PurchaseRequisition & { lines?: PurchaseRequisitionLine[] };

const priorityOptions = [
  { value: "NORMAL", label: "Normal" },
  { value: "URGENT", label: "Urgent" },
  { value: "CRITICAL", label: "Critical" },
];

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING_APPROVAL", label: "Pending Approval" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CONVERTED", label: "Converted" },
];

const emptyPR = {
  prNumber: "",
  plantId: "",
  requiredDate: "",
  priority: "NORMAL",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  description: "",
  quantity: "",
  uom: "KG",
  estimatedRate: "",
  materialGradeId: "",
  notes: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "PENDING_APPROVAL":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Pending Approval</Badge>;
    case "APPROVED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Approved</Badge>;
    case "REJECTED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Rejected</Badge>;
    case "CONVERTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Converted</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getPriorityBadge(priority: string | null) {
  switch (priority) {
    case "URGENT":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Urgent</Badge>;
    case "CRITICAL":
      return <Badge variant="destructive">Critical</Badge>;
    default:
      return <Badge variant="outline">Normal</Badge>;
  }
}

export default function PurchaseRequisitionsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPR, setSelectedPR] = useState<PRWithLines | null>(null);
  const [formData, setFormData] = useState(emptyPR);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [requiredDate, setRequiredDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: requisitions, isLoading, refetch } = useQuery<PurchaseRequisition[]>({
    queryKey: ["/api/scm/requisitions"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: mrpRuns } = useQuery<any[]>({
    queryKey: ["/api/mrp/runs"],
  });

  const { data: mrpPlannedOrders, refetch: refetchMrp } = useQuery<any[]>({
    queryKey: ["/api/mrp/planned-orders"],
    select: (data) => (Array.isArray(data) ? data : []).filter((o: any) => o.orderType === "PURCHASE" && o.status === "PLANNED"),
  });

  const [selectedMrpOrders, setSelectedMrpOrders] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("requisitions");

  const runMrpMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/mrp/run", {});
    },
    onSuccess: () => {
      refetchMrp();
      toast({ title: "MRP run triggered", description: "Planned orders will refresh shortly." });
    },
  });

  const convertMrpMutation = useMutation({
    mutationFn: async (orderIds: string[]) => {
      const orders = (mrpPlannedOrders || []).filter((o: any) => orderIds.includes(o.id));
      const prLines = orders.map((o: any) => ({
        description: o.materialGradeId ? `Material Grade: ${o.materialGradeId}` : "MRP Generated Line",
        materialGradeId: o.materialGradeId || null,
        quantity: String(o.orderQuantity || 1),
        uom: o.uom || "MT",
        requiredDate: o.requiredDate,
        estimatedRate: o.estimatedCost ? String(o.estimatedCost) : null,
      }));
      const prRes = await apiRequest("POST", "/api/scm/requisitions", {
        prNumber: generatePRNumber(),
        plantId: plants?.[0]?.id || "",
        requestedBy: "MRP System",
        requiredDate: orders[0]?.requiredDate || new Date().toISOString().split("T")[0],
        priority: "NORMAL",
        status: "DRAFT",
        purpose: "MRP Generated Requisition",
        lines: prLines,
      });
      for (const orderId of orderIds) {
        try { await apiRequest("PATCH", `/api/mrp/planned-orders/${orderId}`, { status: "RELEASED" }); } catch {}
      }
      return prRes;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/requisitions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mrp/planned-orders"] });
      setSelectedMrpOrders(new Set());
      toast({ title: "PR Created", description: "MRP orders converted to Purchase Requisition." });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { pr: typeof emptyPR; lines: typeof emptyLine[] }) => {
      const validLines = data.lines
        .filter(line => line.description && line.quantity)
        .map(line => ({
          ...line,
          quantity: line.quantity,
          estimatedRate: line.estimatedRate || null,
          estimatedAmount: line.quantity && line.estimatedRate 
            ? (parseFloat(line.quantity) * parseFloat(line.estimatedRate)).toString() 
            : null,
          materialGradeId: line.materialGradeId || null,
        }));
      
      const prRes = await apiRequest("POST", "/api/scm/requisitions", {
        ...data.pr,
        requiredDate: requiredDate ? format(requiredDate, "yyyy-MM-dd") : null,
        lines: validLines,
      });
      return await prRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/requisitions"] });
      setIsCreateOpen(false);
      setFormData(emptyPR);
      setFormLines([{ ...emptyLine }]);
      setRequiredDate(undefined);
      toast({ title: "Requisition created", description: "The purchase requisition has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create requisition", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyPR> }) => {
      await apiRequest("PUT", `/api/scm/requisitions/${id}`, {
        ...data,
        requiredDate: requiredDate ? format(requiredDate, "yyyy-MM-dd") : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/requisitions"] });
      setIsEditOpen(false);
      setSelectedPR(null);
      setRequiredDate(undefined);
      toast({ title: "Requisition updated", description: "The purchase requisition has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update requisition", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/scm/requisitions/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/requisitions"] });
      toast({ title: "Status updated", description: "The requisition status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const filteredRequisitions = requisitions?.filter(pr => {
    const matchesSearch = 
      pr.prNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pr.remarks?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "ALL" || pr.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const toggleRowExpanded = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      const response = await fetch(`/api/scm/requisitions/${id}`, { credentials: "include" });
      const data = await response.json();
      setSelectedPR(data);
    }
    setExpandedRows(newExpanded);
  };

  const openEditDialog = (pr: PurchaseRequisition) => {
    setFormData({
      prNumber: pr.prNumber,
      plantId: pr.plantId,
      requiredDate: pr.requiredDate || "",
      priority: pr.priority || "NORMAL",
      remarks: pr.remarks || "",
    });
    setRequiredDate(pr.requiredDate ? new Date(pr.requiredDate) : undefined);
    setSelectedPR(pr);
    setIsEditOpen(true);
  };

  const openViewDialog = async (pr: PurchaseRequisition) => {
    const response = await fetch(`/api/scm/requisitions/${pr.id}`, { credentials: "include" });
    const data = await response.json();
    setSelectedPR(data);
    setIsViewOpen(true);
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
    setFormLines(newLines);
  };

  const generatePRNumber = () => {
    const date = new Date();
    const prefix = "PR";
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    return `${prefix}${year}${month}${random}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const draftCount = requisitions?.filter(pr => pr.status === "DRAFT").length || 0;
  const pendingCount = requisitions?.filter(pr => pr.status === "PENDING_APPROVAL").length || 0;
  const approvedCount = requisitions?.filter(pr => pr.status === "APPROVED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Purchase Requisitions</h1>
          <p className="text-muted-foreground">Manage material purchase requests</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {hasPermission("PURCHASE_REQUISITIONS", "CREATE") && (
            <Button 
              size="sm" 
              onClick={() => { 
                setFormData({ ...emptyPR, prNumber: generatePRNumber() }); 
                setFormLines([{ ...emptyLine }]);
                setRequiredDate(undefined);
                setIsCreateOpen(true); 
              }} 
              data-testid="button-create-requisition"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Requisition
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Requisitions</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{requisitions?.length || 0}</p>
              </div>
              <ClipboardList className="w-8 h-8 text-muted-foreground/50" />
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
                <p className="text-xs text-muted-foreground">Pending Approval</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-pending">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-approved">{approvedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="requisitions" data-testid="tab-requisitions">
            <ClipboardList className="w-4 h-4 mr-2" />
            Requisitions
          </TabsTrigger>
          <TabsTrigger value="mrp" data-testid="tab-mrp">
            <Brain className="w-4 h-4 mr-2" />
            MRP Recommendations
            {mrpPlannedOrders && mrpPlannedOrders.length > 0 && (
              <Badge className="ml-2" variant="secondary">{mrpPlannedOrders.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requisitions">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-muted-foreground" />
                Purchase Requisitions
              </CardTitle>
              <CardDescription>All requisitions ({filteredRequisitions.length} shown)</CardDescription>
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
                  placeholder="Search requisitions..."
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
          <ScrollArea className="h-[500px]">
            <Table data-testid="table-requisitions">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead>PR Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Required Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[150px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequisitions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No purchase requisitions found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequisitions.map((pr) => (
                    <Collapsible key={pr.id} asChild>
                      <>
                        <TableRow data-testid={`row-requisition-${pr.id}`}>
                          <TableCell>
                            <CollapsibleTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6"
                                onClick={() => toggleRowExpanded(pr.id)}
                                data-testid={`button-expand-${pr.id}`}
                              >
                                {expandedRows.has(pr.id) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell className="font-mono font-medium">{pr.prNumber}</TableCell>
                          <TableCell>{pr.createdAt ? format(new Date(pr.createdAt), "dd-MMM-yyyy") : "-"}</TableCell>
                          <TableCell>{pr.requiredDate ? format(new Date(pr.requiredDate), "dd-MMM-yyyy") : "-"}</TableCell>
                          <TableCell>{getPriorityBadge(pr.priority)}</TableCell>
                          <TableCell>{getStatusBadge(pr.status)}</TableCell>
                          <TableCell className="text-right font-mono">
                            {pr.totalAmount ? `₹${parseFloat(pr.totalAmount).toLocaleString("en-IN")}` : "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openViewDialog(pr)}
                                title="View Details"
                                data-testid={`button-view-requisition-${pr.id}`}
                              >
                                <FileText className="w-4 h-4" />
                              </Button>
                              {pr.status === "DRAFT" && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => openEditDialog(pr)}
                                    title="Edit"
                                    data-testid={`button-edit-requisition-${pr.id}`}
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => statusMutation.mutate({ id: pr.id, status: "PENDING_APPROVAL" })}
                                    title="Submit for Approval"
                                    data-testid={`button-submit-requisition-${pr.id}`}
                                  >
                                    <Send className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                              {pr.status === "PENDING_APPROVAL" && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-green-600"
                                    onClick={() => statusMutation.mutate({ id: pr.id, status: "APPROVED" })}
                                    title="Approve"
                                    data-testid={`button-approve-requisition-${pr.id}`}
                                  >
                                    ✓
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-red-600"
                                    onClick={() => statusMutation.mutate({ id: pr.id, status: "REJECTED" })}
                                    title="Reject"
                                    data-testid={`button-reject-requisition-${pr.id}`}
                                  >
                                    ✗
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                        {expandedRows.has(pr.id) && selectedPR?.id === pr.id && (
                          <TableRow>
                            <TableCell colSpan={8} className="bg-muted/30 p-4">
                              <div className="space-y-2">
                                <p className="text-sm font-medium">Requisition Lines</p>
                                {selectedPR.lines && selectedPR.lines.length > 0 ? (
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Line #</TableHead>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Material Grade</TableHead>
                                        <TableHead className="text-right">Quantity</TableHead>
                                        <TableHead>UOM</TableHead>
                                        <TableHead className="text-right">Est. Rate</TableHead>
                                        <TableHead className="text-right">Est. Amount</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {selectedPR.lines.map(line => (
                                        <TableRow key={line.id}>
                                          <TableCell>{line.lineNumber}</TableCell>
                                          <TableCell>{line.description || "-"}</TableCell>
                                          <TableCell>
                                            {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                                          </TableCell>
                                          <TableCell className="text-right font-mono">{line.quantity}</TableCell>
                                          <TableCell>{line.uom}</TableCell>
                                          <TableCell className="text-right font-mono">
                                            {line.estimatedRate ? `₹${parseFloat(line.estimatedRate).toLocaleString("en-IN")}` : "-"}
                                          </TableCell>
                                          <TableCell className="text-right font-mono">
                                            {line.estimatedAmount ? `₹${parseFloat(line.estimatedAmount).toLocaleString("en-IN")}` : "-"}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                ) : (
                                  <p className="text-sm text-muted-foreground">No lines added</p>
                                )}
                                {pr.status === "APPROVED" && (
                                  <div className="flex items-center justify-between gap-4 mt-2 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                                    <div className="flex items-center gap-2 text-sm">
                                      <span className="font-semibold text-primary">What's Next</span>
                                      <span className="text-muted-foreground">This PR is approved — create a Purchase Order to proceed with procurement.</span>
                                    </div>
                                    <Link href="/purchase-orders">
                                      <Button size="sm" data-testid={`button-create-po-${pr.id}`}>
                                        Create PO <ArrowRight className="ml-1 h-3 w-3" />
                                      </Button>
                                    </Link>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    </Collapsible>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="mrp">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Brain className="w-5 h-5 text-muted-foreground" />
                    MRP Recommendations
                  </CardTitle>
                  <CardDescription>
                    Purchase planned orders from the latest MRP run
                    {mrpRuns && mrpRuns.length > 0 && ` — Last run: ${new Date(mrpRuns[0]?.createdAt || Date.now()).toLocaleDateString()}`}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {selectedMrpOrders.size > 0 && (
                    <Button
                      size="sm"
                      onClick={() => convertMrpMutation.mutate(Array.from(selectedMrpOrders))}
                      disabled={convertMrpMutation.isPending}
                      data-testid="button-convert-to-pr"
                    >
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Convert {selectedMrpOrders.size} to PR
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => runMrpMutation.mutate()}
                    disabled={runMrpMutation.isPending}
                    data-testid="button-run-mrp"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    {runMrpMutation.isPending ? "Running..." : "Run MRP"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {!mrpPlannedOrders || mrpPlannedOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Brain className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="font-medium">No purchase planned orders</p>
                  <p className="text-sm mt-1">Run MRP to generate planned orders from demand and inventory data.</p>
                  <Button
                    className="mt-4"
                    variant="outline"
                    size="sm"
                    onClick={() => runMrpMutation.mutate()}
                    disabled={runMrpMutation.isPending}
                    data-testid="button-run-mrp-empty"
                  >
                    Run MRP Now
                  </Button>
                </div>
              ) : (
                <Table data-testid="table-mrp-orders">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]">
                        <input
                          type="checkbox"
                          checked={selectedMrpOrders.size === mrpPlannedOrders.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMrpOrders(new Set(mrpPlannedOrders.map((o: any) => o.id)));
                            } else {
                              setSelectedMrpOrders(new Set());
                            }
                          }}
                          data-testid="checkbox-select-all-mrp"
                        />
                      </TableHead>
                      <TableHead>Material Grade</TableHead>
                      <TableHead>Order Qty</TableHead>
                      <TableHead>UOM</TableHead>
                      <TableHead>Required Date</TableHead>
                      <TableHead>Preferred Supplier</TableHead>
                      <TableHead className="text-right">Est. Cost</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mrpPlannedOrders.map((order: any) => (
                      <TableRow key={order.id} data-testid={`row-mrp-order-${order.id}`}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedMrpOrders.has(order.id)}
                            onChange={(e) => {
                              const next = new Set(selectedMrpOrders);
                              if (e.target.checked) next.add(order.id);
                              else next.delete(order.id);
                              setSelectedMrpOrders(next);
                            }}
                            data-testid={`checkbox-mrp-order-${order.id}`}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{order.materialGradeId || "—"}</TableCell>
                        <TableCell>{order.orderQuantity}</TableCell>
                        <TableCell>{order.uom || "MT"}</TableCell>
                        <TableCell>{order.requiredDate ? new Date(order.requiredDate).toLocaleDateString() : "—"}</TableCell>
                        <TableCell className="text-muted-foreground">{order.preferredSupplierId || "Any"}</TableCell>
                        <TableCell className="text-right">
                          {order.estimatedCost ? `₹${parseFloat(order.estimatedCost).toLocaleString("en-IN")}` : "—"}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => convertMrpMutation.mutate([order.id])}
                            disabled={convertMrpMutation.isPending}
                            data-testid={`button-convert-mrp-${order.id}`}
                          >
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Convert
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Purchase Requisition</DialogTitle>
            <DialogDescription>Create a new material purchase request</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prNumber">PR Number *</Label>
                <Input
                  id="prNumber"
                  value={formData.prNumber}
                  onChange={(e) => setFormData({ ...formData, prNumber: e.target.value })}
                  data-testid="input-pr-number"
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Required Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !requiredDate && "text-muted-foreground"
                      )}
                      data-testid="input-required-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {requiredDate ? format(requiredDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={requiredDate}
                      onSelect={setRequiredDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(v) => setFormData({ ...formData, priority: v })}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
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
                data-testid="input-remarks"
              />
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-medium">Requisition Lines</Label>
                <Button type="button" variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Line
                </Button>
              </div>
              <div className="space-y-4">
                {formLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-md">
                    <div className="col-span-3 space-y-1">
                      <Label className="text-xs">Description *</Label>
                      <Input
                        value={line.description}
                        onChange={(e) => updateLine(index, "description", e.target.value)}
                        placeholder="Item description"
                        data-testid={`input-line-description-${index}`}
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
                    <div className="col-span-2 space-y-1">
                      <Label className="text-xs">Quantity *</Label>
                      <Input
                        type="number"
                        value={line.quantity}
                        onChange={(e) => updateLine(index, "quantity", e.target.value)}
                        placeholder="0"
                        data-testid={`input-line-quantity-${index}`}
                      />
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
                    <div className="col-span-2 space-y-1">
                      <Label className="text-xs">Est. Rate</Label>
                      <Input
                        type="number"
                        value={line.estimatedRate}
                        onChange={(e) => updateLine(index, "estimatedRate", e.target.value)}
                        placeholder="0.00"
                        data-testid={`input-line-rate-${index}`}
                      />
                    </div>
                    <div className="col-span-1 space-y-1">
                      <Label className="text-xs">Amount</Label>
                      <div className="h-9 px-3 py-2 text-sm bg-muted rounded-md">
                        {line.quantity && line.estimatedRate 
                          ? `₹${(parseFloat(line.quantity) * parseFloat(line.estimatedRate)).toLocaleString("en-IN")}`
                          : "-"
                        }
                      </div>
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
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ pr: formData, lines: formLines })}
              disabled={!formData.prNumber || !formData.plantId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Requisition"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Purchase Requisition</DialogTitle>
            <DialogDescription>Update requisition details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-prNumber">PR Number *</Label>
                <Input
                  id="edit-prNumber"
                  value={formData.prNumber}
                  onChange={(e) => setFormData({ ...formData, prNumber: e.target.value })}
                  data-testid="input-edit-pr-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-plantId">Plant *</Label>
                <Select 
                  value={formData.plantId} 
                  onValueChange={(v) => setFormData({ ...formData, plantId: v })}
                >
                  <SelectTrigger data-testid="select-edit-plant">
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
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Required Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !requiredDate && "text-muted-foreground"
                      )}
                      data-testid="input-edit-required-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {requiredDate ? format(requiredDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={requiredDate}
                      onSelect={setRequiredDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(v) => setFormData({ ...formData, priority: v })}
                >
                  <SelectTrigger data-testid="select-edit-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              onClick={() => selectedPR && updateMutation.mutate({ id: selectedPR.id, data: formData })}
              disabled={!formData.prNumber || !formData.plantId || updateMutation.isPending}
              data-testid="button-edit-save"
            >
              {updateMutation.isPending ? "Updating..." : "Update Requisition"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Requisition Details: {selectedPR?.prNumber}</DialogTitle>
            <DialogDescription>View purchase requisition information</DialogDescription>
          </DialogHeader>
          {selectedPR && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">PR Number</Label>
                  <p className="font-mono font-medium">{selectedPR.prNumber}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div>{getStatusBadge(selectedPR.status)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Priority</Label>
                  <div>{getPriorityBadge(selectedPR.priority)}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Plant</Label>
                  <p>{plants?.find(p => p.id === selectedPR.plantId)?.plantName || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Required Date</Label>
                  <p>{selectedPR.requiredDate ? format(new Date(selectedPR.requiredDate), "dd-MMM-yyyy") : "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Amount</Label>
                  <p className="font-mono font-medium">
                    {selectedPR.totalAmount ? `₹${parseFloat(selectedPR.totalAmount).toLocaleString("en-IN")}` : "-"}
                  </p>
                </div>
              </div>
              {selectedPR.remarks && (
                <div>
                  <Label className="text-xs text-muted-foreground">Remarks</Label>
                  <p className="text-sm">{selectedPR.remarks}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <Label className="text-base font-medium">Requisition Lines</Label>
                {selectedPR.lines && selectedPR.lines.length > 0 ? (
                  <Table className="mt-2">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Line #</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Material Grade</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead className="text-right">Est. Rate</TableHead>
                        <TableHead className="text-right">Est. Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPR.lines.map(line => (
                        <TableRow key={line.id}>
                          <TableCell>{line.lineNumber}</TableCell>
                          <TableCell>{line.description || "-"}</TableCell>
                          <TableCell>
                            {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                          </TableCell>
                          <TableCell className="text-right font-mono">{line.quantity}</TableCell>
                          <TableCell>{line.uom}</TableCell>
                          <TableCell className="text-right font-mono">
                            {line.estimatedRate ? `₹${parseFloat(line.estimatedRate).toLocaleString("en-IN")}` : "-"}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {line.estimatedAmount ? `₹${parseFloat(line.estimatedAmount).toLocaleString("en-IN")}` : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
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
    </div>
  );
}
