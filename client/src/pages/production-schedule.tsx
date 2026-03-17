import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { ProductionSchedule, SchedulingResource, WorkOrder, JobCard } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, addDays, subDays } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "DELAYED", label: "Delayed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptySchedule = {
  scheduleDate: "",
  workOrderId: "",
  jobCardId: "",
  resourceId: "",
  scheduledStartTime: "",
  scheduledEndTime: "",
  scheduledQuantity: "",
  sequence: "1",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "SCHEDULED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Scheduled</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "DELAYED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Delayed</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

export default function ProductionSchedulePage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [resourceFilter, setResourceFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptySchedule);
  const [scheduleDate, setScheduleDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const dateStr = format(selectedDate, "yyyy-MM-dd");

  const { data: schedules, isLoading, refetch } = useQuery<ProductionSchedule[]>({
    queryKey: ["/api/aps/schedule/date", dateStr],
    queryFn: async () => {
      const res = await fetch(`/api/aps/schedule/date/${dateStr}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch schedules");
      return res.json();
    },
  });

  const { data: allSchedules } = useQuery<ProductionSchedule[]>({
    queryKey: ["/api/aps/schedule"],
  });

  const { data: resources } = useQuery<SchedulingResource[]>({
    queryKey: ["/api/aps/resources"],
  });

  const { data: workOrdersData } = useQuery<{ workOrders: WorkOrder[] }>({
    queryKey: ["/api/mes/work-orders"],
  });
  const workOrders = workOrdersData?.workOrders ?? [];

  const { data: jobCardsData } = useQuery<{ jobCards: JobCard[] }>({
    queryKey: ["/api/mes/job-cards"],
  });
  const jobCards = jobCardsData?.jobCards ?? [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptySchedule) => {
      const startDateTime = scheduleDate && data.scheduledStartTime 
        ? new Date(`${format(scheduleDate, "yyyy-MM-dd")}T${data.scheduledStartTime}:00`)
        : null;
      const endDateTime = scheduleDate && data.scheduledEndTime
        ? new Date(`${format(scheduleDate, "yyyy-MM-dd")}T${data.scheduledEndTime}:00`)
        : null;

      const payload = {
        scheduleDate: scheduleDate ? format(scheduleDate, "yyyy-MM-dd") : null,
        workOrderId: data.workOrderId,
        jobCardId: data.jobCardId || null,
        resourceId: data.resourceId,
        scheduledStartTime: startDateTime?.toISOString() || null,
        scheduledEndTime: endDateTime?.toISOString() || null,
        scheduledQuantity: data.scheduledQuantity ? parseInt(data.scheduledQuantity) : 0,
        sequence: data.sequence ? parseInt(data.sequence) : 1,
      };
      const res = await apiRequest("POST", "/api/aps/schedule", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule"] });
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule/date", dateStr] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Schedule created", description: "The production schedule has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create schedule", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/aps/schedule/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule"] });
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule/date", dateStr] });
      toast({ title: "Status updated", description: "The schedule status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(emptySchedule);
    setScheduleDate(selectedDate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const goToPreviousDay = () => setSelectedDate(subDays(selectedDate, 1));
  const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1));
  const goToToday = () => setSelectedDate(new Date());

  const getStatusActions = (schedule: ProductionSchedule) => {
    const actions = [];
    switch (schedule.status) {
      case "SCHEDULED":
        actions.push({ label: "Start", status: "IN_PROGRESS", icon: Play });
        break;
      case "IN_PROGRESS":
        actions.push({ label: "Complete", status: "COMPLETED", icon: CheckCircle2 });
        actions.push({ label: "Delay", status: "DELAYED", icon: AlertTriangle });
        break;
    }
    return actions;
  };

  const filteredSchedules = schedules?.filter(s => {
    const wo = workOrders?.find(w => w.id === s.workOrderId);
    const res = resources?.find(r => r.id === s.resourceId);
    const matchesSearch = 
      wo?.workOrderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      res?.resourceName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    const matchesResource = resourceFilter === "ALL" || s.resourceId === resourceFilter;
    return matchesSearch && matchesStatus && matchesResource;
  }) || [];

  const getWorkOrderNumber = (id: string | null) => {
    if (!id) return "-";
    const wo = workOrders?.find(w => w.id === id);
    return wo ? wo.workOrderNumber : "-";
  };

  const getJobCardNumber = (id: string | null) => {
    if (!id) return "-";
    const jc = jobCards?.find(j => j.id === id);
    return jc ? jc.jobCardNumber : "-";
  };

  const getResourceName = (id: string | null) => {
    if (!id) return "-";
    const res = resources?.find(r => r.id === id);
    return res ? res.resourceName : "-";
  };

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "-";
    try {
      return format(new Date(dateStr), "HH:mm");
    } catch {
      return "-";
    }
  };

  const scheduledCount = allSchedules?.filter(s => s.status === "SCHEDULED").length || 0;
  const inProgressCount = allSchedules?.filter(s => s.status === "IN_PROGRESS").length || 0;
  const completedCount = allSchedules?.filter(s => s.status === "COMPLETED").length || 0;
  const delayedCount = allSchedules?.filter(s => s.status === "DELAYED").length || 0;

  const filteredJobCards = jobCards?.filter(jc => 
    !formData.workOrderId || jc.workOrderId === formData.workOrderId
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Production Schedule</h1>
          <p className="text-muted-foreground">View and manage production schedules</p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-create-schedule">
          <Plus className="w-4 h-4 mr-2" />
          New Schedule Entry
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Scheduled</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-scheduled">{scheduledCount}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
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
              <Play className="w-8 h-8 text-yellow-500" />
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
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Delayed</p>
                <p className="text-2xl font-bold text-red-600" data-testid="count-delayed">{delayedCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPreviousDay} data-testid="button-prev-day">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="min-w-[180px]" data-testid="button-select-date">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {format(selectedDate, "EEEE, dd MMM yyyy")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={selectedDate} onSelect={(d) => d && setSelectedDate(d)} initialFocus />
                  </PopoverContent>
                </Popover>
                <Button variant="outline" size="icon" onClick={goToNextDay} data-testid="button-next-day">
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={goToToday} data-testid="button-today">
                  Today
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search schedules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-schedules"
                />
              </div>
              <Select value={resourceFilter} onValueChange={setResourceFilter}>
                <SelectTrigger className="w-40" data-testid="select-resource-filter">
                  <SelectValue placeholder="Resource" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Resources</SelectItem>
                  {resources?.map(r => (
                    <SelectItem key={r.id} value={r.id}>{r.resourceName}</SelectItem>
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
          ) : filteredSchedules.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No schedules for {format(selectedDate, "dd MMM yyyy")}</p>
              <p className="text-sm">Try selecting a different date or adjusting filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Work Order</TableHead>
                    <TableHead>Job Card</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>Scheduled Time</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[160px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSchedules.map((schedule) => {
                    const actions = getStatusActions(schedule);
                    return (
                      <TableRow key={schedule.id} data-testid={`row-schedule-${schedule.id}`}>
                        <TableCell className="font-mono font-medium">{getWorkOrderNumber(schedule.workOrderId)}</TableCell>
                        <TableCell>{getJobCardNumber(schedule.jobCardId)}</TableCell>
                        <TableCell>{getResourceName(schedule.resourceId)}</TableCell>
                        <TableCell>
                          {formatTime(schedule.scheduledStartTime)} - {formatTime(schedule.scheduledEndTime)}
                        </TableCell>
                        <TableCell className="text-right font-mono">{schedule.scheduledQuantity || 0}</TableCell>
                        <TableCell>{getStatusBadge(schedule.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {actions.map((action, idx) => (
                              <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                onClick={() => statusMutation.mutate({ id: schedule.id, status: action.status })}
                                data-testid={`button-${action.label.toLowerCase()}-${schedule.id}`}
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

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Schedule Entry</DialogTitle>
            <DialogDescription>
              Create a new production schedule entry
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Schedule Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !scheduleDate && "text-muted-foreground")}
                      data-testid="button-schedule-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {scheduleDate ? format(scheduleDate, "dd MMM yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={scheduleDate} onSelect={setScheduleDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="workOrderId">Work Order *</Label>
                <Select
                  value={formData.workOrderId}
                  onValueChange={(value) => setFormData({ ...formData, workOrderId: value, jobCardId: "" })}
                >
                  <SelectTrigger data-testid="select-work-order">
                    <SelectValue placeholder="Select work order" />
                  </SelectTrigger>
                  <SelectContent>
                    {workOrders?.filter(wo => wo.status === "RELEASED" || wo.status === "IN_PROGRESS").map(wo => (
                      <SelectItem key={wo.id} value={wo.id}>{wo.workOrderNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="jobCardId">Job Card</Label>
                <Select
                  value={formData.jobCardId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, jobCardId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-job-card">
                    <SelectValue placeholder="Select job card (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {filteredJobCards.map(jc => (
                      <SelectItem key={jc.id} value={jc.id}>{jc.jobCardNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="resourceId">Resource *</Label>
                <Select
                  value={formData.resourceId}
                  onValueChange={(value) => setFormData({ ...formData, resourceId: value })}
                >
                  <SelectTrigger data-testid="select-resource">
                    <SelectValue placeholder="Select resource" />
                  </SelectTrigger>
                  <SelectContent>
                    {resources?.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.resourceName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledStartTime">Start Time *</Label>
                <Input
                  id="scheduledStartTime"
                  type="time"
                  value={formData.scheduledStartTime}
                  onChange={(e) => setFormData({ ...formData, scheduledStartTime: e.target.value })}
                  required
                  data-testid="input-start-time"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledEndTime">End Time *</Label>
                <Input
                  id="scheduledEndTime"
                  type="time"
                  value={formData.scheduledEndTime}
                  onChange={(e) => setFormData({ ...formData, scheduledEndTime: e.target.value })}
                  required
                  data-testid="input-end-time"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledQuantity">Scheduled Quantity *</Label>
                <Input
                  id="scheduledQuantity"
                  type="number"
                  value={formData.scheduledQuantity}
                  onChange={(e) => setFormData({ ...formData, scheduledQuantity: e.target.value })}
                  placeholder="0"
                  required
                  data-testid="input-scheduled-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sequence">Sequence</Label>
                <Input
                  id="sequence"
                  type="number"
                  value={formData.sequence}
                  onChange={(e) => setFormData({ ...formData, sequence: e.target.value })}
                  placeholder="1"
                  data-testid="input-sequence"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                {createMutation.isPending ? "Creating..." : "Create Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
