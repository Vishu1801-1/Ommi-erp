import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  RefreshCw,
  AlertTriangle,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
} from "lucide-react";
import type { CustomerComplaint, Party, Employee } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type ComplaintWithCustomer = CustomerComplaint & { customerName?: string };

const priorityConfig: Record<string, { label: string; className: string }> = {
  LOW: { label: "Low", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  MEDIUM: { label: "Medium", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  HIGH: { label: "High", className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  CRITICAL: { label: "Critical", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

const categoryConfig: Record<string, { label: string; className: string }> = {
  QUALITY: { label: "Quality", className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  DELIVERY: { label: "Delivery", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  DOCUMENTATION: { label: "Documentation", className: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400" },
  PRICING: { label: "Pricing", className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  OTHER: { label: "Other", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
};

const statusConfig: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  OPEN: { label: "Open", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: AlertTriangle },
  IN_PROGRESS: { label: "In Progress", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Clock },
  RESOLVED: { label: "Resolved", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  CLOSED: { label: "Closed", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400", icon: CheckCircle2 },
  REOPENED: { label: "Reopened", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
};

const statusWorkflow = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export default function CustomerComplaintsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintWithCustomer | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isResolveOpen, setIsResolveOpen] = useState(false);
  const [resolution, setResolution] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const { toast } = useToast();

  const { data: complaints, isLoading, refetch } = useQuery<CustomerComplaint[]>({
    queryKey: ["/api/complaints"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const customers = parties?.filter((p) => p.isCustomer) || [];

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/complaints/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      toast({ title: "Status Updated", description: "The complaint status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CustomerComplaint> }) => {
      await apiRequest("PATCH", `/api/complaints/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      setIsResolveOpen(false);
      setResolution("");
      toast({ title: "Complaint Updated", description: "The complaint has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update complaint", variant: "destructive" });
    },
  });

  const getCustomerName = (customerId: string) => {
    return customers.find((c) => c.id === customerId)?.partyName || "Unknown";
  };

  const getEmployeeName = (employeeId: string | null) => {
    if (!employeeId) return "Unassigned";
    const emp = employees?.find((e) => e.id === employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : "Unknown";
  };

  const getNextStatus = (currentStatus: string): string | null => {
    const currentIndex = statusWorkflow.indexOf(currentStatus);
    if (currentIndex >= 0 && currentIndex < statusWorkflow.length - 1) {
      return statusWorkflow[currentIndex + 1];
    }
    return null;
  };

  const filteredComplaints = complaints?.filter((complaint) => {
    const matchesSearch =
      complaint.complaintNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || complaint.status === statusFilter;
    const matchesPriority = priorityFilter === "ALL" || complaint.priority === priorityFilter;
    const matchesCategory = categoryFilter === "ALL" || complaint.category === categoryFilter;
    const matchesCustomer = customerFilter === "ALL" || complaint.customerId === customerFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesCustomer;
  }) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Customer Complaints</h1>
          <p className="text-sm text-muted-foreground">Manage and resolve customer complaints</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by complaint # or subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>
              <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={customerFilter} onValueChange={setCustomerFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-customer-filter">
                  <SelectValue placeholder="Customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.partyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  {Object.keys(statusConfig).map((status) => (
                    <SelectItem key={status} value={status}>
                      {statusConfig[status].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-priority-filter">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Priority</SelectItem>
                  {Object.keys(priorityConfig).map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priorityConfig[priority].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  {Object.keys(categoryConfig).map((category) => (
                    <SelectItem key={category} value={category}>
                      {categoryConfig[category].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No complaints found</h3>
              <p className="text-sm text-muted-foreground">
                Customer complaints will appear here.
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Complaint #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredComplaints.map((complaint) => {
                    const priority = priorityConfig[complaint.priority || "MEDIUM"];
                    const category = categoryConfig[complaint.category || "OTHER"];
                    const status = statusConfig[complaint.status || "OPEN"];
                    const StatusIcon = status.icon;
                    const nextStatus = getNextStatus(complaint.status || "OPEN");

                    return (
                      <TableRow key={complaint.id} data-testid={`row-complaint-${complaint.id}`}>
                        <TableCell className="font-medium">{complaint.complaintNumber}</TableCell>
                        <TableCell>
                          {complaint.complaintDate
                            ? format(new Date(complaint.complaintDate), "MMM d, yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>{getCustomerName(complaint.customerId)}</TableCell>
                        <TableCell>
                          <Badge className={category.className}>{category.label}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={priority.className}>{priority.label}</Badge>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">{complaint.subject}</TableCell>
                        <TableCell>{getEmployeeName(complaint.assignedTo)}</TableCell>
                        <TableCell>
                          <Badge className={status.className}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedComplaint({
                                  ...complaint,
                                  customerName: getCustomerName(complaint.customerId),
                                });
                                setIsDetailsOpen(true);
                              }}
                              data-testid={`button-view-${complaint.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {nextStatus && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  if (nextStatus === "RESOLVED") {
                                    setSelectedComplaint(complaint);
                                    setIsResolveOpen(true);
                                  } else {
                                    statusMutation.mutate({ id: complaint.id, status: nextStatus });
                                  }
                                }}
                                disabled={statusMutation.isPending}
                                data-testid={`button-status-${complaint.id}`}
                              >
                                {nextStatus === "IN_PROGRESS" && "Start"}
                                {nextStatus === "RESOLVED" && "Resolve"}
                                {nextStatus === "CLOSED" && "Close"}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Complaint Details</DialogTitle>
            <DialogDescription>
              {selectedComplaint?.complaintNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Customer</Label>
                  <p className="font-medium">{selectedComplaint.customerName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Date</Label>
                  <p className="font-medium">
                    {selectedComplaint.complaintDate
                      ? format(new Date(selectedComplaint.complaintDate), "MMM d, yyyy")
                      : "-"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Category</Label>
                  <Badge className={categoryConfig[selectedComplaint.category || "OTHER"].className}>
                    {categoryConfig[selectedComplaint.category || "OTHER"].label}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Priority</Label>
                  <Badge className={priorityConfig[selectedComplaint.priority || "MEDIUM"].className}>
                    {priorityConfig[selectedComplaint.priority || "MEDIUM"].label}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Status</Label>
                  <Badge className={statusConfig[selectedComplaint.status || "OPEN"].className}>
                    {statusConfig[selectedComplaint.status || "OPEN"].label}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Assigned To</Label>
                  <Select
                    value={assignedTo || selectedComplaint.assignedTo || ""}
                    onValueChange={(value) => {
                      setAssignedTo(value);
                      updateMutation.mutate({ id: selectedComplaint.id, data: { assignedTo: value } });
                    }}
                  >
                    <SelectTrigger className="w-full" data-testid="select-assign">
                      <SelectValue placeholder="Assign to..." />
                    </SelectTrigger>
                    <SelectContent>
                      {employees?.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Subject</Label>
                <p className="font-medium">{selectedComplaint.subject}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Description</Label>
                <p className="text-sm whitespace-pre-wrap bg-muted p-3 rounded-md">
                  {selectedComplaint.description}
                </p>
              </div>
              {selectedComplaint.resolution && (
                <div>
                  <Label className="text-muted-foreground text-xs">Resolution</Label>
                  <p className="text-sm whitespace-pre-wrap bg-green-50 dark:bg-green-900/20 p-3 rounded-md">
                    {selectedComplaint.resolution}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isResolveOpen} onOpenChange={setIsResolveOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Resolve Complaint</DialogTitle>
            <DialogDescription>
              Enter the resolution details for this complaint.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolution">Resolution *</Label>
              <Textarea
                id="resolution"
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                rows={4}
                placeholder="Describe how the complaint was resolved..."
                data-testid="input-resolution"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResolveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedComplaint && resolution) {
                  updateMutation.mutate({
                    id: selectedComplaint.id,
                    data: {
                      resolution,
                      status: "RESOLVED",
                      resolvedDate: format(new Date(), "yyyy-MM-dd"),
                    },
                  });
                }
              }}
              disabled={!resolution || updateMutation.isPending}
              data-testid="button-submit-resolution"
            >
              {updateMutation.isPending ? "Saving..." : "Resolve Complaint"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
