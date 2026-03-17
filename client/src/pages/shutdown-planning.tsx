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
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Copy,
  ChevronRight,
  ChevronDown,
  Calendar,
  Clock,
  IndianRupee,
  ListChecks,
} from "lucide-react";
import type { ShutdownPlan, ShutdownTask, Equipment } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const shutdownTypeOptions = [
  { value: "ANNUAL", label: "Annual" },
  { value: "MID_YEAR", label: "Mid-Year" },
  { value: "EMERGENCY", label: "Emergency" },
  { value: "EQUIPMENT_SPECIFIC", label: "Equipment Specific" },
];

const statusOptions = [
  { value: "PLANNING", label: "Planning" },
  { value: "APPROVED", label: "Approved" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const taskStatusOptions = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const emptyPlan = {
  shutdownName: "",
  plannedStartDate: "",
  plannedEndDate: "",
  actualStartDate: "",
  actualEndDate: "",
  shutdownType: "ANNUAL",
  budgetEstimated: "",
  actualCost: "",
  status: "PLANNING",
};

const emptyTask = {
  taskDescription: "",
  equipmentId: "",
  assignedTo: "",
  estimatedHours: "",
  partsRequired: [] as string[],
  sequencePriority: "",
  status: "PENDING",
  actualHours: "",
  remarks: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PLANNING":
      return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" data-testid="badge-status-planning">Planning</Badge>;
    case "APPROVED":
      return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" data-testid="badge-status-approved">Approved</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30" data-testid="badge-status-in-progress">In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30" data-testid="badge-status-completed">Completed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getTaskStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="outline" className="border-gray-400 text-gray-600 dark:text-gray-400" data-testid="badge-task-pending">Pending</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" data-testid="badge-task-in-progress">In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30" data-testid="badge-task-completed">Completed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getShutdownTypeBadge(type: string | null) {
  switch (type) {
    case "ANNUAL":
      return <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400">Annual</Badge>;
    case "MID_YEAR":
      return <Badge variant="outline" className="border-orange-500 text-orange-600 dark:text-orange-400">Mid-Year</Badge>;
    case "EMERGENCY":
      return <Badge variant="outline" className="border-red-500 text-red-600 dark:text-red-400">Emergency</Badge>;
    case "EQUIPMENT_SPECIFIC":
      return <Badge variant="outline" className="border-purple-500 text-purple-600 dark:text-purple-400">Equipment Specific</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function formatCurrency(val: string | null | undefined) {
  if (!val) return "-";
  const num = parseFloat(val);
  if (isNaN(num)) return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num);
}

export default function ShutdownPlanningPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [planDialogOpen, setPlanDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ShutdownPlan | null>(null);
  const [planForm, setPlanForm] = useState(emptyPlan);
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ShutdownTask | null>(null);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [taskPlanId, setTaskPlanId] = useState<string>("");
  const [partsInput, setPartsInput] = useState("");

  const { data: plans, isLoading: plansLoading } = useQuery<ShutdownPlan[]>({
    queryKey: ["/api/cmms/shutdown-plans"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const equipmentMap = new Map((equipment || []).map(e => [e.id, e]));

  const createPlanMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => apiRequest("POST", "/api/cmms/shutdown-plans", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shutdown-plans"] });
      setPlanDialogOpen(false);
      toast({ title: "Shutdown plan created" });
    },
    onError: () => toast({ title: "Failed to create plan", variant: "destructive" }),
  });

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) => apiRequest("PATCH", `/api/cmms/shutdown-plans/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shutdown-plans"] });
      setPlanDialogOpen(false);
      toast({ title: "Shutdown plan updated" });
    },
    onError: () => toast({ title: "Failed to update plan", variant: "destructive" }),
  });

  const createTaskMutation = useMutation({
    mutationFn: ({ planId, data }: { planId: string; data: Record<string, unknown> }) => apiRequest("POST", `/api/cmms/shutdown-plans/${planId}/tasks`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shutdown-plans", variables.planId, "tasks"] });
      setTaskDialogOpen(false);
      toast({ title: "Task added" });
    },
    onError: () => toast({ title: "Failed to add task", variant: "destructive" }),
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ planId, taskId, data }: { planId: string; taskId: string; data: Record<string, unknown> }) => apiRequest("PATCH", `/api/cmms/shutdown-plans/${planId}/tasks/${taskId}`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shutdown-plans", variables.planId, "tasks"] });
      setTaskDialogOpen(false);
      toast({ title: "Task updated" });
    },
    onError: () => toast({ title: "Failed to update task", variant: "destructive" }),
  });

  const deleteTaskMutation = useMutation({
    mutationFn: ({ planId, taskId }: { planId: string; taskId: string }) => apiRequest("DELETE", `/api/cmms/shutdown-plans/${planId}/tasks/${taskId}`),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shutdown-plans", variables.planId, "tasks"] });
      toast({ title: "Task deleted" });
    },
    onError: () => toast({ title: "Failed to delete task", variant: "destructive" }),
  });

  const filteredPlans = (plans || []).filter(p => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.shutdownName.toLowerCase().includes(q);
    }
    return true;
  });

  function openCreatePlan() {
    setEditingPlan(null);
    setPlanForm(emptyPlan);
    setPlanDialogOpen(true);
  }

  function openEditPlan(plan: ShutdownPlan) {
    setEditingPlan(plan);
    setPlanForm({
      shutdownName: plan.shutdownName || "",
      plannedStartDate: plan.plannedStartDate || "",
      plannedEndDate: plan.plannedEndDate || "",
      actualStartDate: plan.actualStartDate || "",
      actualEndDate: plan.actualEndDate || "",
      shutdownType: plan.shutdownType || "ANNUAL",
      budgetEstimated: plan.budgetEstimated || "",
      actualCost: plan.actualCost || "",
      status: plan.status || "PLANNING",
    });
    setPlanDialogOpen(true);
  }

  function handleCopyPlan(plan: ShutdownPlan) {
    setEditingPlan(null);
    setPlanForm({
      shutdownName: `${plan.shutdownName} (Copy)`,
      plannedStartDate: "",
      plannedEndDate: "",
      actualStartDate: "",
      actualEndDate: "",
      shutdownType: plan.shutdownType || "ANNUAL",
      budgetEstimated: plan.budgetEstimated || "",
      actualCost: "",
      status: "PLANNING",
    });
    setPlanDialogOpen(true);
    toast({ title: "Plan copied as starting point. Adjust dates and save." });
  }

  function handleSavePlan() {
    const data: Record<string, unknown> = {
      shutdownName: planForm.shutdownName,
      shutdownType: planForm.shutdownType,
      status: planForm.status,
      plannedStartDate: planForm.plannedStartDate || null,
      plannedEndDate: planForm.plannedEndDate || null,
      actualStartDate: planForm.actualStartDate || null,
      actualEndDate: planForm.actualEndDate || null,
      budgetEstimated: planForm.budgetEstimated || null,
      actualCost: planForm.actualCost || null,
    };
    if (editingPlan) {
      updatePlanMutation.mutate({ id: editingPlan.id, data });
    } else {
      createPlanMutation.mutate(data);
    }
  }

  function openCreateTask(planId: string) {
    setTaskPlanId(planId);
    setEditingTask(null);
    setTaskForm(emptyTask);
    setPartsInput("");
    setTaskDialogOpen(true);
  }

  function openEditTask(planId: string, task: ShutdownTask) {
    setTaskPlanId(planId);
    setEditingTask(task);
    setTaskForm({
      taskDescription: task.taskDescription || "",
      equipmentId: task.equipmentId || "",
      assignedTo: task.assignedTo || "",
      estimatedHours: task.estimatedHours || "",
      partsRequired: task.partsRequired || [],
      sequencePriority: task.sequencePriority?.toString() || "",
      status: task.status || "PENDING",
      actualHours: task.actualHours || "",
      remarks: task.remarks || "",
    });
    setPartsInput((task.partsRequired || []).join(", "));
    setTaskDialogOpen(true);
  }

  function handleSaveTask() {
    const parts = partsInput.split(",").map(s => s.trim()).filter(Boolean);
    const data: Record<string, unknown> = {
      taskDescription: taskForm.taskDescription,
      equipmentId: taskForm.equipmentId || null,
      assignedTo: taskForm.assignedTo || null,
      estimatedHours: taskForm.estimatedHours || null,
      partsRequired: parts.length > 0 ? parts : null,
      sequencePriority: taskForm.sequencePriority ? parseInt(taskForm.sequencePriority) : null,
      status: taskForm.status,
      actualHours: taskForm.actualHours || null,
      remarks: taskForm.remarks || null,
    };
    if (editingTask) {
      updateTaskMutation.mutate({ planId: taskPlanId, taskId: editingTask.id, data });
    } else {
      createTaskMutation.mutate({ planId: taskPlanId, data });
    }
  }

  const summaryCards = (() => {
    const all = plans || [];
    const planning = all.filter(p => p.status === "PLANNING").length;
    const inProgress = all.filter(p => p.status === "IN_PROGRESS").length;
    const completed = all.filter(p => p.status === "COMPLETED").length;
    const totalBudget = all.reduce((s, p) => s + (parseFloat(p.budgetEstimated || "0")), 0);
    const totalActual = all.reduce((s, p) => s + (parseFloat(p.actualCost || "0")), 0);
    return { planning, inProgress, completed, totalBudget, totalActual, total: all.length };
  })();

  if (plansLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-shutdown-planning">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Shutdown Planning</h1>
          <p className="text-sm text-muted-foreground">Plan and track maintenance shutdowns, tasks, and budgets</p>
        </div>
        <Button onClick={openCreatePlan} data-testid="button-create-plan">
          <Plus className="w-4 h-4 mr-2" />
          New Shutdown Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card data-testid="card-summary-total">
          <CardContent className="pt-4 pb-4">
            <div className="text-sm text-muted-foreground">Total Plans</div>
            <div className="text-2xl font-bold">{summaryCards.total}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-summary-planning">
          <CardContent className="pt-4 pb-4">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Planning</div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{summaryCards.planning}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-summary-in-progress">
          <CardContent className="pt-4 pb-4">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> In Progress</div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{summaryCards.inProgress}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-summary-budget">
          <CardContent className="pt-4 pb-4">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" /> Total Budget</div>
            <div className="text-lg font-bold">{formatCurrency(summaryCards.totalBudget.toString())}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-summary-actual">
          <CardContent className="pt-4 pb-4">
            <div className="text-sm text-muted-foreground flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" /> Total Actual</div>
            <div className="text-lg font-bold">{formatCurrency(summaryCards.totalActual.toString())}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search shutdown plans..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-plans"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {statusOptions.map(o => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filteredPlans.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground" data-testid="text-no-plans">
              No shutdown plans found. Create one to get started.
            </CardContent>
          </Card>
        ) : (
          filteredPlans.map(plan => (
            <PlanRow
              key={plan.id}
              plan={plan}
              isExpanded={expandedPlanId === plan.id}
              onToggleExpand={() => setExpandedPlanId(expandedPlanId === plan.id ? null : plan.id)}
              onEdit={() => openEditPlan(plan)}
              onCopy={() => handleCopyPlan(plan)}
              onAddTask={() => openCreateTask(plan.id)}
              onEditTask={(task) => openEditTask(plan.id, task)}
              onDeleteTask={(taskId) => deleteTaskMutation.mutate({ planId: plan.id, taskId })}
              equipmentMap={equipmentMap}
            />
          ))
        )}
      </div>

      <Dialog open={planDialogOpen} onOpenChange={setPlanDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="dialog-plan-form">
          <DialogHeader>
            <DialogTitle>{editingPlan ? "Edit Shutdown Plan" : "New Shutdown Plan"}</DialogTitle>
            <DialogDescription>
              {editingPlan ? "Update the shutdown plan details." : "Create a new maintenance shutdown plan."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Shutdown Name *</Label>
              <Input
                value={planForm.shutdownName}
                onChange={(e) => setPlanForm({ ...planForm, shutdownName: e.target.value })}
                placeholder="e.g. Annual Shutdown 2026"
                data-testid="input-plan-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <Select value={planForm.shutdownType} onValueChange={(v) => setPlanForm({ ...planForm, shutdownType: v })}>
                  <SelectTrigger data-testid="select-plan-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {shutdownTypeOptions.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={planForm.status} onValueChange={(v) => setPlanForm({ ...planForm, status: v })}>
                  <SelectTrigger data-testid="select-plan-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Planned Start</Label>
                <Input type="date" value={planForm.plannedStartDate} onChange={(e) => setPlanForm({ ...planForm, plannedStartDate: e.target.value })} data-testid="input-planned-start" />
              </div>
              <div>
                <Label>Planned End</Label>
                <Input type="date" value={planForm.plannedEndDate} onChange={(e) => setPlanForm({ ...planForm, plannedEndDate: e.target.value })} data-testid="input-planned-end" />
              </div>
            </div>
            {(planForm.status === "IN_PROGRESS" || planForm.status === "COMPLETED") && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Actual Start</Label>
                  <Input type="date" value={planForm.actualStartDate} onChange={(e) => setPlanForm({ ...planForm, actualStartDate: e.target.value })} data-testid="input-actual-start" />
                </div>
                <div>
                  <Label>Actual End</Label>
                  <Input type="date" value={planForm.actualEndDate} onChange={(e) => setPlanForm({ ...planForm, actualEndDate: e.target.value })} data-testid="input-actual-end" />
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Budget Estimated</Label>
                <Input type="number" value={planForm.budgetEstimated} onChange={(e) => setPlanForm({ ...planForm, budgetEstimated: e.target.value })} placeholder="0" data-testid="input-budget" />
              </div>
              <div>
                <Label>Actual Cost</Label>
                <Input type="number" value={planForm.actualCost} onChange={(e) => setPlanForm({ ...planForm, actualCost: e.target.value })} placeholder="0" data-testid="input-actual-cost" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlanDialogOpen(false)} data-testid="button-cancel-plan">Cancel</Button>
            <Button onClick={handleSavePlan} disabled={!planForm.shutdownName || createPlanMutation.isPending || updatePlanMutation.isPending} data-testid="button-save-plan">
              {editingPlan ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent className="max-w-2xl" data-testid="dialog-task-form">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Edit Task" : "Add Task"}</DialogTitle>
            <DialogDescription>
              {editingTask ? "Update the shutdown task." : "Add a new task to this shutdown plan."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Task Description *</Label>
              <Textarea
                value={taskForm.taskDescription}
                onChange={(e) => setTaskForm({ ...taskForm, taskDescription: e.target.value })}
                placeholder="Describe the maintenance task..."
                data-testid="input-task-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Equipment</Label>
                <Select value={taskForm.equipmentId || "_none"} onValueChange={(v) => setTaskForm({ ...taskForm, equipmentId: v === "_none" ? "" : v })}>
                  <SelectTrigger data-testid="select-task-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {(equipment || []).map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Assigned To</Label>
                <Input
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  placeholder="Person name"
                  data-testid="input-task-assigned"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Est. Hours</Label>
                <Input type="number" value={taskForm.estimatedHours} onChange={(e) => setTaskForm({ ...taskForm, estimatedHours: e.target.value })} placeholder="0" data-testid="input-task-est-hours" />
              </div>
              <div>
                <Label>Actual Hours</Label>
                <Input type="number" value={taskForm.actualHours} onChange={(e) => setTaskForm({ ...taskForm, actualHours: e.target.value })} placeholder="0" data-testid="input-task-actual-hours" />
              </div>
              <div>
                <Label>Priority</Label>
                <Input type="number" value={taskForm.sequencePriority} onChange={(e) => setTaskForm({ ...taskForm, sequencePriority: e.target.value })} placeholder="1" data-testid="input-task-priority" />
              </div>
            </div>
            <div>
              <Label>Parts Required (comma separated)</Label>
              <Input
                value={partsInput}
                onChange={(e) => setPartsInput(e.target.value)}
                placeholder="e.g. Bearing 6205, Oil seal, V-belt"
                data-testid="input-task-parts"
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={taskForm.status} onValueChange={(v) => setTaskForm({ ...taskForm, status: v })}>
                <SelectTrigger data-testid="select-task-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {taskStatusOptions.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Remarks</Label>
              <Textarea
                value={taskForm.remarks}
                onChange={(e) => setTaskForm({ ...taskForm, remarks: e.target.value })}
                placeholder="Any additional notes..."
                data-testid="input-task-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskDialogOpen(false)} data-testid="button-cancel-task">Cancel</Button>
            <Button onClick={handleSaveTask} disabled={!taskForm.taskDescription || createTaskMutation.isPending || updateTaskMutation.isPending} data-testid="button-save-task">
              {editingTask ? "Update" : "Add Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PlanRow({
  plan,
  isExpanded,
  onToggleExpand,
  onEdit,
  onCopy,
  onAddTask,
  onEditTask,
  onDeleteTask,
  equipmentMap,
}: {
  plan: ShutdownPlan;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onCopy: () => void;
  onAddTask: () => void;
  onEditTask: (task: ShutdownTask) => void;
  onDeleteTask: (taskId: string) => void;
  equipmentMap: Map<string, Equipment>;
}) {
  const { data: tasks, isLoading: tasksLoading } = useQuery<ShutdownTask[]>({
    queryKey: ["/api/cmms/shutdown-plans", plan.id, "tasks"],
    enabled: isExpanded,
  });

  const sortedTasks = (tasks || []).sort((a, b) => (a.sequencePriority || 999) - (b.sequencePriority || 999));
  const totalEstHours = sortedTasks.reduce((s, t) => s + parseFloat(t.estimatedHours || "0"), 0);
  const totalActHours = sortedTasks.reduce((s, t) => s + parseFloat(t.actualHours || "0"), 0);
  const completedTasks = sortedTasks.filter(t => t.status === "COMPLETED").length;
  const budgetNum = parseFloat(plan.budgetEstimated || "0");
  const actualNum = parseFloat(plan.actualCost || "0");
  const budgetVariance = budgetNum > 0 ? ((actualNum - budgetNum) / budgetNum * 100) : 0;

  return (
    <Card data-testid={`card-plan-${plan.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleExpand}
            data-testid={`button-expand-plan-${plan.id}`}
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-base" data-testid={`text-plan-name-${plan.id}`}>{plan.shutdownName}</span>
              {getStatusBadge(plan.status)}
              {getShutdownTypeBadge(plan.shutdownType)}
            </div>
            <div className="text-sm text-muted-foreground mt-1 flex items-center gap-4 flex-wrap">
              {plan.plannedStartDate && plan.plannedEndDate && (
                <span data-testid={`text-plan-dates-${plan.id}`}>
                  {plan.plannedStartDate} to {plan.plannedEndDate}
                </span>
              )}
              {budgetNum > 0 && (
                <span data-testid={`text-plan-budget-${plan.id}`}>
                  Budget: {formatCurrency(plan.budgetEstimated)}
                </span>
              )}
              {actualNum > 0 && (
                <span data-testid={`text-plan-actual-${plan.id}`}>
                  Actual: {formatCurrency(plan.actualCost)}
                  {budgetNum > 0 && (
                    <span className={budgetVariance > 0 ? "text-red-600 dark:text-red-400 ml-1" : budgetVariance < 0 ? "text-green-600 dark:text-green-400 ml-1" : "ml-1"}>
                      ({budgetVariance > 0 ? "+" : ""}{budgetVariance.toFixed(1)}%)
                    </span>
                  )}
                </span>
              )}
              {isExpanded && sortedTasks.length > 0 && (
                <span className="flex items-center gap-1" data-testid={`text-plan-task-summary-${plan.id}`}>
                  <ListChecks className="w-3.5 h-3.5" />
                  {completedTasks}/{sortedTasks.length} tasks done
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onCopy} title="Copy as new plan" data-testid={`button-copy-plan-${plan.id}`}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onEdit} data-testid={`button-edit-plan-${plan.id}`}>
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0">
          {plan.actualStartDate || plan.actualEndDate ? (
            <div className="text-sm text-muted-foreground mb-3">
              Actual: {plan.actualStartDate || "?"} to {plan.actualEndDate || "?"}
            </div>
          ) : null}

          {budgetNum > 0 && actualNum > 0 && (
            <div className="mb-4 p-3 rounded-md bg-muted/50" data-testid={`section-budget-comparison-${plan.id}`}>
              <div className="text-sm font-medium mb-2">Budget vs Actual</div>
              <div className="flex items-center gap-6 flex-wrap text-sm">
                <div>
                  <span className="text-muted-foreground">Budget:</span>{" "}
                  <span className="font-medium">{formatCurrency(plan.budgetEstimated)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Actual:</span>{" "}
                  <span className="font-medium">{formatCurrency(plan.actualCost)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Variance:</span>{" "}
                  <span className={`font-medium ${budgetVariance > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}>
                    {budgetVariance > 0 ? "+" : ""}{formatCurrency((actualNum - budgetNum).toString())} ({budgetVariance.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="text-sm font-medium flex items-center gap-2">
              Tasks
              {sortedTasks.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  {sortedTasks.length} total &middot; Est: {totalEstHours}h &middot; Act: {totalActHours}h
                </Badge>
              )}
            </div>
            <Button size="sm" variant="outline" onClick={onAddTask} data-testid={`button-add-task-${plan.id}`}>
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Task
            </Button>
          </div>

          {tasksLoading ? (
            <Skeleton className="h-24" />
          ) : sortedTasks.length === 0 ? (
            <div className="text-sm text-muted-foreground py-4 text-center" data-testid={`text-no-tasks-${plan.id}`}>
              No tasks yet. Add tasks to plan the shutdown work.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]">#</TableHead>
                    <TableHead>Task</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Est. Hrs</TableHead>
                    <TableHead>Act. Hrs</TableHead>
                    <TableHead>Parts</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTasks.map((task, idx) => {
                    const eq = task.equipmentId ? equipmentMap.get(task.equipmentId) : null;
                    return (
                      <TableRow key={task.id} data-testid={`row-task-${task.id}`}>
                        <TableCell className="text-muted-foreground">{task.sequencePriority || idx + 1}</TableCell>
                        <TableCell>
                          <div className="font-medium text-sm" data-testid={`text-task-desc-${task.id}`}>{task.taskDescription}</div>
                          {task.remarks && <div className="text-xs text-muted-foreground mt-0.5">{task.remarks}</div>}
                        </TableCell>
                        <TableCell className="text-sm">{eq ? `${eq.equipmentCode}` : "-"}</TableCell>
                        <TableCell className="text-sm">{task.assignedTo || "-"}</TableCell>
                        <TableCell className="text-sm">{task.estimatedHours || "-"}</TableCell>
                        <TableCell className="text-sm">{task.actualHours || "-"}</TableCell>
                        <TableCell className="text-sm">
                          {(task.partsRequired && task.partsRequired.length > 0) ? (
                            <div className="flex flex-wrap gap-1">
                              {task.partsRequired.map((p, i) => (
                                <Badge key={i} variant="outline" className="text-xs">{p}</Badge>
                              ))}
                            </div>
                          ) : "-"}
                        </TableCell>
                        <TableCell>{getTaskStatusBadge(task.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => onEditTask(task)} data-testid={`button-edit-task-${task.id}`}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => onDeleteTask(task.id)} data-testid={`button-delete-task-${task.id}`}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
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
      )}
    </Card>
  );
}
