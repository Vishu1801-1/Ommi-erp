import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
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
  MessageSquare,
  Plus,
  Eye,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { PortalLayout } from "@/components/portal-layout";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { usePortalAuth } from "@/hooks/use-portal-auth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { CustomerComplaint } from "@shared/schema";

const priorityConfig: Record<string, { label: string; className: string }> = {
  LOW: { label: "Low", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  MEDIUM: { label: "Medium", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  HIGH: { label: "High", className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  CRITICAL: { label: "Critical", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
};

const categoryConfig: Record<string, string> = {
  QUALITY: "Quality Issue",
  DELIVERY: "Delivery Issue",
  DOCUMENTATION: "Documentation",
  PRICING: "Pricing Issue",
  OTHER: "Other",
};

const statusConfig: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  OPEN: { label: "Open", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400", icon: AlertTriangle },
  IN_PROGRESS: { label: "In Progress", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", icon: Clock },
  RESOLVED: { label: "Resolved", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle2 },
  CLOSED: { label: "Closed", className: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400", icon: CheckCircle2 },
  REOPENED: { label: "Reopened", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
};

const emptyForm = {
  category: "",
  priority: "MEDIUM",
  subject: "",
  description: "",
};

export default function PortalComplaintsPage() {
  const [, setLocation] = useLocation();
  const { portalUser, isLoading: authLoading, logout } = usePortalAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<CustomerComplaint | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const { toast } = useToast();

  const { data: complaints, isLoading } = useQuery<CustomerComplaint[]>({
    queryKey: ["/api/portal/complaints"],
    enabled: !!portalUser,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyForm) => {
      const complaintNumber = `CMP-${Date.now().toString(36).toUpperCase()}`;
      const res = await apiRequest("POST", "/api/portal/complaints", {
        ...data,
        complaintNumber,
        complaintDate: format(new Date(), "yyyy-MM-dd"),
        status: "OPEN",
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portal/complaints"] });
      setIsCreateOpen(false);
      setFormData(emptyForm);
      toast({ title: "Complaint Submitted", description: "Your complaint has been submitted successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to submit complaint", variant: "destructive" });
    },
  });

  const handleSubmit = () => {
    if (!formData.category || !formData.subject || !formData.description) {
      toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-12 w-48" />
      </div>
    );
  }

  if (!portalUser) {
    return null;
  }

  return (
    <PortalLayout onLogout={logout} customerName={portalUser.name}>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold" data-testid="page-title">
              My Complaints
            </h1>
            <p className="text-sm text-muted-foreground">
              Submit and track your complaints
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-new-complaint">
            <Plus className="h-4 w-4 mr-2" />
            New Complaint
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : complaints?.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-medium">No complaints</h3>
                <p className="text-sm text-muted-foreground">
                  You haven't submitted any complaints yet.
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Complaint #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {complaints?.map((complaint) => {
                      const priority = priorityConfig[complaint.priority || "MEDIUM"];
                      const status = statusConfig[complaint.status || "OPEN"];
                      const StatusIcon = status.icon;
                      return (
                        <TableRow key={complaint.id} data-testid={`row-complaint-${complaint.id}`}>
                          <TableCell className="font-medium">
                            {complaint.complaintNumber}
                          </TableCell>
                          <TableCell>
                            {complaint.complaintDate
                              ? format(new Date(complaint.complaintDate), "MMM d, yyyy")
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {categoryConfig[complaint.category] || complaint.category}
                          </TableCell>
                          <TableCell>
                            <Badge className={priority.className}>{priority.label}</Badge>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {complaint.subject}
                          </TableCell>
                          <TableCell>
                            <Badge className={status.className}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {status.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedComplaint(complaint);
                                setIsDetailsOpen(true);
                              }}
                              data-testid={`button-view-${complaint.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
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

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Submit New Complaint</DialogTitle>
              <DialogDescription>
                Describe your issue and we'll address it promptly.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryConfig).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(priorityConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Brief description of the issue"
                  data-testid="input-subject"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Provide detailed information about your complaint..."
                  data-testid="input-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                data-testid="button-submit"
              >
                {createMutation.isPending ? "Submitting..." : "Submit Complaint"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Complaint Details</DialogTitle>
            </DialogHeader>
            {selectedComplaint && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-xs">Complaint #</Label>
                    <p className="font-medium">{selectedComplaint.complaintNumber}</p>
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
                    <p className="font-medium">
                      {categoryConfig[selectedComplaint.category] || selectedComplaint.category}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Priority</Label>
                    <Badge
                      className={priorityConfig[selectedComplaint.priority || "MEDIUM"].className}
                    >
                      {priorityConfig[selectedComplaint.priority || "MEDIUM"].label}
                    </Badge>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-muted-foreground text-xs">Status</Label>
                    <Badge className={statusConfig[selectedComplaint.status || "OPEN"].className}>
                      {statusConfig[selectedComplaint.status || "OPEN"].label}
                    </Badge>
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
                    {selectedComplaint.resolvedDate && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Resolved on{" "}
                        {format(new Date(selectedComplaint.resolvedDate), "MMM d, yyyy")}
                      </p>
                    )}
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
      </div>
    </PortalLayout>
  );
}
