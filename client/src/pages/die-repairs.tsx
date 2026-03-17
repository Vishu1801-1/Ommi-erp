import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Play,
  Clock,
  Wrench,
  AlertTriangle,
} from "lucide-react";
import type { DieRepairRequest, Die } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const repairTypes = [
  { value: "REGRIND", label: "Regrind — Re-sharpen edges" },
  { value: "RE_SINK", label: "Re-Sink — Re-machine cavity" },
  { value: "WELD_REPAIR", label: "Weld Repair — Weld + re-machine" },
  { value: "POLISH", label: "Polish — Surface texture" },
  { value: "RE_COAT", label: "Re-Coat — TiN/TiAlN coating" },
  { value: "RECONDITION", label: "Recondition — General refurbishment" },
  { value: "REPLACE_INSERT", label: "Replace Insert — Worn inserts/rings/pins" },
];

const urgencyOptions = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "ASSESSED", label: "Assessed" },
  { value: "APPROVED", label: "Approved" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "REJECTED", label: "Rejected" },
];

const emptyRepairRequest = {
  requestNumber: "",
  dieId: "",
  repairType: "REGRIND",
  problemDescription: "",
  urgency: "MEDIUM",
};

const emptyAssessment = {
  assessmentNotes: "",
  estimatedCost: "",
  estimatedDays: "",
};

const emptyCompletion = {
  actualCost: "",
  repairNotes: "",
  postRepairShots: "",
};

function generateRequestNumber() {
  const date = new Date();
  const dateStr = format(date, "yyyyMMdd");
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `DRR-${dateStr}-${random}`;
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Pending</Badge>;
    case "ASSESSED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Assessed</Badge>;
    case "APPROVED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Approved</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "REJECTED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Rejected</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getUrgencyBadge(urgency: string | null) {
  switch (urgency) {
    case "LOW":
    case "NORMAL":
      return <Badge variant="secondary" data-testid={`urgency-${urgency}`}>{urgency === "NORMAL" ? "Normal" : "Low"}</Badge>;
    case "MEDIUM":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`urgency-${urgency}`}>Medium</Badge>;
    case "HIGH":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`urgency-${urgency}`}>High</Badge>;
    case "URGENT":
    case "CRITICAL":
      return <Badge variant="destructive" data-testid={`urgency-${urgency}`}>{urgency === "CRITICAL" ? "Critical" : "Urgent"}</Badge>;
    default:
      return <Badge variant="outline" data-testid={`urgency-${urgency}`}>{urgency}</Badge>;
  }
}

function getRepairTypeBadge(type: string | null) {
  switch (type) {
    case "REGRIND":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Regrind</Badge>;
    case "RE_SINK":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Re-Sink</Badge>;
    case "WELD_REPAIR":
    case "WELDING":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">{type === "WELDING" ? "Welding" : "Weld Repair"}</Badge>;
    case "POLISH":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Polish</Badge>;
    case "RE_COAT":
      return <Badge className="bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400">Re-Coat</Badge>;
    case "RECONDITION":
    case "REMACHINING":
      return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">{type === "REMACHINING" ? "Remachining" : "Recondition"}</Badge>;
    case "REPLACE_INSERT":
      return <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400">Replace Insert</Badge>;
    case "SURFACE_TREATMENT":
      return <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400">Surface Treatment</Badge>;
    case "FULL_REPAIR":
      return <Badge variant="destructive">Full Repair</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function formatCurrency(value: string | null | undefined) {
  if (!value) return "-";
  const num = parseFloat(value);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(num);
}

export default function DieRepairsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [urgencyFilter, setUrgencyFilter] = useState("ALL");
  const [dieFilter, setDieFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAssessOpen, setIsAssessOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<DieRepairRequest | null>(null);
  const [formData, setFormData] = useState(emptyRepairRequest);
  const [assessmentData, setAssessmentData] = useState(emptyAssessment);
  const [completionData, setCompletionData] = useState(emptyCompletion);
  const [completionDate, setCompletionDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: repairRequests, isLoading, refetch } = useQuery<DieRepairRequest[]>({
    queryKey: ["/api/toolroom/repair-requests"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyRepairRequest) => {
      const payload = {
        ...data,
        requestDate: format(new Date(), "yyyy-MM-dd"),
      };
      const res = await apiRequest("POST", "/api/toolroom/repair-requests", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/repair-requests"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Request created", description: "The die repair request has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create request", variant: "destructive" });
    },
  });

  const assessMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyAssessment }) => {
      const payload = {
        status: "ASSESSED",
        assessmentNotes: data.assessmentNotes,
        estimatedCost: data.estimatedCost ? parseFloat(data.estimatedCost).toFixed(2) : null,
        estimatedDays: data.estimatedDays ? parseInt(data.estimatedDays) : null,
      };
      await apiRequest("PATCH", `/api/toolroom/repair-requests/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/repair-requests"] });
      setIsAssessOpen(false);
      setSelectedRequest(null);
      setAssessmentData(emptyAssessment);
      toast({ title: "Assessment completed", description: "The repair request has been assessed." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to assess request", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, additionalData }: { id: string; status: string; additionalData?: Record<string, unknown> }) => {
      if (additionalData) {
        await apiRequest("PATCH", `/api/toolroom/repair-requests/${id}`, { status, ...additionalData });
      } else {
        await apiRequest("PATCH", `/api/toolroom/repair-requests/${id}/status`, { status });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/repair-requests"] });
      toast({ title: "Status updated", description: "The repair request status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyCompletion }) => {
      const payload = {
        status: "COMPLETED",
        actualCost: data.actualCost ? parseFloat(data.actualCost).toFixed(2) : null,
        repairNotes: data.repairNotes || null,
        postRepairShots: data.postRepairShots ? parseInt(data.postRepairShots) : null,
        completionDate: completionDate ? format(completionDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      };
      await apiRequest("PATCH", `/api/toolroom/repair-requests/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/repair-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      setIsCompleteOpen(false);
      setSelectedRequest(null);
      setCompletionData(emptyCompletion);
      setCompletionDate(undefined);
      toast({ title: "Repair completed", description: "The die repair has been marked as complete. Die restored to Available." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to complete repair", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ ...emptyRepairRequest, requestNumber: generateRequestNumber() });
  };

  const openCreateDialog = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openAssessDialog = (request: DieRepairRequest) => {
    setSelectedRequest(request);
    setAssessmentData(emptyAssessment);
    setIsAssessOpen(true);
  };

  const openCompleteDialog = (request: DieRepairRequest) => {
    setSelectedRequest(request);
    setCompletionData(emptyCompletion);
    setCompletionDate(undefined);
    setIsCompleteOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleAssess = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRequest) {
      assessMutation.mutate({ id: selectedRequest.id, data: assessmentData });
    }
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRequest) {
      completeMutation.mutate({ id: selectedRequest.id, data: completionData });
    }
  };

  const handleApprove = (request: DieRepairRequest) => {
    statusMutation.mutate({
      id: request.id,
      status: "APPROVED",
      additionalData: { approvedDate: format(new Date(), "yyyy-MM-dd") },
    });
  };

  const getStatusActions = (request: DieRepairRequest) => {
    const actions = [];
    switch (request.status) {
      case "PENDING":
        actions.push({ label: "Assess", action: () => openAssessDialog(request), icon: ClipboardCheck });
        actions.push({ label: "Reject", status: "REJECTED", icon: XCircle, variant: "destructive" as const });
        break;
      case "ASSESSED":
        actions.push({ label: "Approve", action: () => handleApprove(request), icon: CheckCircle2 });
        actions.push({ label: "Reject", status: "REJECTED", icon: XCircle, variant: "destructive" as const });
        break;
      case "APPROVED":
        actions.push({ label: "Start Work", status: "IN_PROGRESS", icon: Play });
        break;
      case "IN_PROGRESS":
        actions.push({ label: "Complete", action: () => openCompleteDialog(request), icon: CheckCircle2 });
        break;
    }
    return actions;
  };

  const filteredRequests = repairRequests?.filter(req => {
    const die = dies?.find(d => d.id === req.dieId);
    const matchesSearch =
      req.requestNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die?.dieCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || req.status === statusFilter;
    const matchesUrgency = urgencyFilter === "ALL" || req.urgency === urgencyFilter;
    const matchesDie = dieFilter === "ALL" || req.dieId === dieFilter;
    return matchesSearch && matchesStatus && matchesUrgency && matchesDie;
  }) || [];

  const getDieCode = (id: string | null) => {
    if (!id) return "-";
    const die = dies?.find(d => d.id === id);
    return die ? die.dieCode : "-";
  };

  const pendingCount = repairRequests?.filter(r => r.status === "PENDING").length || 0;
  const assessedCount = repairRequests?.filter(r => r.status === "ASSESSED").length || 0;
  const inProgressCount = repairRequests?.filter(r => r.status === "IN_PROGRESS").length || 0;
  const completedCount = repairRequests?.filter(r => r.status === "COMPLETED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Die Repair Requests</h1>
          <p className="text-muted-foreground">Manage die repair and maintenance requests</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-create-repair-request">
          <Plus className="w-4 h-4 mr-2" />
          New Repair Request
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold" data-testid="count-pending">{pendingCount}</p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Assessed</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-assessed">{assessedCount}</p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-yellow-600" data-testid="count-in-progress">{inProgressCount}</p>
              </div>
              <Wrench className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-completed">{completedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-repair"
                />
              </div>
              <Select value={dieFilter} onValueChange={setDieFilter}>
                <SelectTrigger className="w-40" data-testid="select-die-filter">
                  <SelectValue placeholder="Die" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Dies</SelectItem>
                  {dies?.map(die => (
                    <SelectItem key={die.id} value={die.id}>{die.dieCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
                <SelectTrigger className="w-32" data-testid="select-urgency-filter">
                  <SelectValue placeholder="Urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Urgency</SelectItem>
                  {urgencyOptions.map(opt => (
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
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No die repair requests found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request #</TableHead>
                    <TableHead>Die Code</TableHead>
                    <TableHead>Repair Type</TableHead>
                    <TableHead>Urgency</TableHead>
                    <TableHead>Est. Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead className="w-[180px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => {
                    const actions = getStatusActions(request);
                    return (
                      <TableRow key={request.id} data-testid={`row-repair-${request.id}`}>
                        <TableCell className="font-mono font-medium">{request.requestNumber}</TableCell>
                        <TableCell>{getDieCode(request.dieId)}</TableCell>
                        <TableCell>{getRepairTypeBadge(request.repairType)}</TableCell>
                        <TableCell>{getUrgencyBadge(request.urgency)}</TableCell>
                        <TableCell>{formatCurrency(request.estimatedCost)}</TableCell>
                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                        <TableCell>
                          {request.requestDate ? format(new Date(request.requestDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {actions.map((action, idx) => (
                              <Button
                                key={idx}
                                variant={action.variant || "outline"}
                                size="sm"
                                onClick={() => {
                                  if ('action' in action && action.action) {
                                    action.action();
                                  } else if ('status' in action) {
                                    statusMutation.mutate({ id: request.id, status: action.status });
                                  }
                                }}
                                data-testid={`button-${action.label.toLowerCase().replace(' ', '-')}-${request.id}`}
                              >
                                <action.icon className="w-3 h-3 mr-1" />
                                {action.label}
                              </Button>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Die Repair Request</DialogTitle>
            <DialogDescription>
              Create a new die repair or maintenance request
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="requestNumber">Request Number *</Label>
                <Input
                  id="requestNumber"
                  value={formData.requestNumber}
                  onChange={(e) => setFormData({ ...formData, requestNumber: e.target.value })}
                  required
                  data-testid="input-request-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dieId">Die *</Label>
                <Select
                  value={formData.dieId}
                  onValueChange={(value) => setFormData({ ...formData, dieId: value })}
                >
                  <SelectTrigger data-testid="select-die">
                    <SelectValue placeholder="Select die" />
                  </SelectTrigger>
                  <SelectContent>
                    {dies?.map(die => (
                      <SelectItem key={die.id} value={die.id}>
                        {die.dieCode} - {die.dieName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="repairType">Repair Type *</Label>
                  <Select
                    value={formData.repairType}
                    onValueChange={(value) => setFormData({ ...formData, repairType: value })}
                  >
                    <SelectTrigger data-testid="select-repair-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {repairTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="urgency">Urgency *</Label>
                  <Select
                    value={formData.urgency}
                    onValueChange={(value) => setFormData({ ...formData, urgency: value })}
                  >
                    <SelectTrigger data-testid="select-urgency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {urgencyOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="problemDescription">Problem Description *</Label>
                <Textarea
                  id="problemDescription"
                  value={formData.problemDescription}
                  onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
                  required
                  rows={4}
                  data-testid="input-problem-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-repair">
                {createMutation.isPending ? "Creating..." : "Create Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAssessOpen} onOpenChange={setIsAssessOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Assess Repair Request</DialogTitle>
            <DialogDescription>
              Provide assessment details for this die repair request
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAssess}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="assessmentNotes">Assessment Notes</Label>
                <Textarea
                  id="assessmentNotes"
                  value={assessmentData.assessmentNotes}
                  onChange={(e) => setAssessmentData({ ...assessmentData, assessmentNotes: e.target.value })}
                  rows={4}
                  data-testid="input-assessment-notes"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="estimatedCost">Estimated Cost (INR)</Label>
                  <Input
                    id="estimatedCost"
                    type="number"
                    step="0.01"
                    min="0"
                    value={assessmentData.estimatedCost}
                    onChange={(e) => setAssessmentData({ ...assessmentData, estimatedCost: e.target.value })}
                    data-testid="input-estimated-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimatedDays">Estimated Days</Label>
                  <Input
                    id="estimatedDays"
                    type="number"
                    min="1"
                    value={assessmentData.estimatedDays}
                    onChange={(e) => setAssessmentData({ ...assessmentData, estimatedDays: e.target.value })}
                    data-testid="input-estimated-days"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAssessOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={assessMutation.isPending} data-testid="button-submit-assessment">
                {assessMutation.isPending ? "Submitting..." : "Submit Assessment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompleteOpen} onOpenChange={setIsCompleteOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Complete Repair</DialogTitle>
            <DialogDescription>
              Enter completion details for this die repair
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleComplete}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Completion Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !completionDate && "text-muted-foreground"
                      )}
                      data-testid="button-completion-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {completionDate ? format(completionDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={completionDate}
                      onSelect={setCompletionDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="actualCost">Actual Cost (INR)</Label>
                  <Input
                    id="actualCost"
                    type="number"
                    step="0.01"
                    min="0"
                    value={completionData.actualCost}
                    onChange={(e) => setCompletionData({ ...completionData, actualCost: e.target.value })}
                    data-testid="input-actual-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postRepairShots">Post-Repair Shots</Label>
                  <Input
                    id="postRepairShots"
                    type="number"
                    min="0"
                    value={completionData.postRepairShots}
                    onChange={(e) => setCompletionData({ ...completionData, postRepairShots: e.target.value })}
                    data-testid="input-post-repair-shots"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="repairNotes">Repair Notes</Label>
                <Textarea
                  id="repairNotes"
                  value={completionData.repairNotes}
                  onChange={(e) => setCompletionData({ ...completionData, repairNotes: e.target.value })}
                  rows={4}
                  data-testid="input-repair-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCompleteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={completeMutation.isPending} data-testid="button-submit-completion">
                {completeMutation.isPending ? "Completing..." : "Complete Repair"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
