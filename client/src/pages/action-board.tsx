import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ClipboardList, Plus, AlertCircle, CheckCircle2, Clock, Trash2, Edit, Target } from "lucide-react";
import type { ActionItem, Employee, KpiDefinition } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const DEPARTMENTS = ["Marketing", "Production", "Quality", "Maintenance", "Finance", "HR"] as const;
const PRIORITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;
const STATUSES = ["OPEN", "IN_PROGRESS", "COMPLETED"] as const;

const CATEGORY_SUGGESTIONS: Record<string, string[]> = {
  Marketing: ["Order Booking", "Customer Complaints", "Customer Retention", "Market Analysis"],
  Production: ["OTIF Delivery", "Production Target", "Downtime Reduction", "Process Improvement"],
  Quality: ["Systemic Failure", "NCR Trend", "CAPA Follow-up", "Inspection Pass Rate"],
  Maintenance: ["Equipment Uptime", "PM Compliance", "Spare Parts"],
  Finance: ["Cost Control", "Budget Adherence", "Collection"],
  HR: ["Training", "Safety Compliance", "Attendance"],
};

const PRIORITY_CLASSES: Record<string, string> = {
  CRITICAL: "bg-red-500/20 text-red-500 border-red-500/30",
  HIGH: "bg-amber-500/20 text-amber-500 border-amber-500/30",
  MEDIUM: "bg-blue-500/20 text-blue-500 border-blue-500/30",
  LOW: "border-muted-foreground/30 text-muted-foreground",
};

const STATUS_CLASSES: Record<string, string> = {
  OPEN: "border-muted-foreground/30 text-muted-foreground",
  IN_PROGRESS: "bg-amber-500/20 text-amber-500 border-amber-500/30",
  COMPLETED: "bg-emerald-500/20 text-emerald-500 border-emerald-500/30",
  OVERDUE: "bg-red-500/20 text-red-500 border-red-500/30",
};

interface TaskForm {
  title: string;
  description: string;
  department: string;
  category: string;
  assignedToId: string;
  kpiDefinitionId: string;
  priority: string;
  dueDate: string;
  targetValue: string;
  actualValue: string;
  remarks: string;
}

const defaultForm = (): TaskForm => ({
  title: "",
  description: "",
  department: "",
  category: "",
  assignedToId: "",
  kpiDefinitionId: "",
  priority: "MEDIUM",
  dueDate: "",
  targetValue: "",
  actualValue: "",
  remarks: "",
});

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function ActionBoardPage() {
  const { toast } = useToast();
  const [activeDept, setActiveDept] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ActionItem | null>(null);
  const [form, setForm] = useState<TaskForm>(defaultForm());

  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (activeDept !== "All") params.set("department", activeDept);
    return params.toString();
  }, [activeDept]);

  const { data: actionItems = [], isLoading } = useQuery<ActionItem[]>({
    queryKey: ["/api/action-items", queryParams ? `?${queryParams}` : ""],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const kpiDeptFilter = form.department || undefined;
  const kpiQueryParams = kpiDeptFilter ? `?department=${kpiDeptFilter}` : "";
  const { data: kpiDefinitions = [] } = useQuery<KpiDefinition[]>({
    queryKey: ["/api/kpi-definitions", kpiQueryParams],
  });

  const employeeMap = useMemo(() => {
    const map = new Map<string, Employee>();
    employees.forEach((e) => map.set(e.id, e));
    return map;
  }, [employees]);

  const stats = useMemo(() => {
    const today = todayStr();
    const total = actionItems.length;
    const open = actionItems.filter((i) => i.status === "OPEN" || i.status === "IN_PROGRESS").length;
    const overdue = actionItems.filter(
      (i) => i.dueDate && i.dueDate < today && i.status !== "COMPLETED"
    ).length;
    const completed = actionItems.filter((i) => i.status === "COMPLETED").length;
    return { total, open, overdue, completed };
  }, [actionItems]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/action-items", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/action-items"] });
      closeDialog();
      toast({ title: "Task created", description: "New action item has been added." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/action-items/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/action-items"] });
      closeDialog();
      toast({ title: "Task updated", description: "Action item has been updated." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/action-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/action-items"] });
      toast({ title: "Task deleted", description: "Action item has been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  function closeDialog() {
    setDialogOpen(false);
    setEditingItem(null);
    setForm(defaultForm());
  }

  function openCreateDialog() {
    setEditingItem(null);
    setForm(defaultForm());
    setDialogOpen(true);
  }

  function openEditDialog(item: ActionItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description || "",
      department: item.department,
      category: item.category || "",
      assignedToId: item.assignedToId || "",
      kpiDefinitionId: item.kpiDefinitionId || "",
      priority: item.priority,
      dueDate: item.dueDate || "",
      targetValue: item.targetValue ? String(item.targetValue) : "",
      actualValue: item.actualValue ? String(item.actualValue) : "",
      remarks: item.remarks || "",
    });
    setDialogOpen(true);
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.department) {
      toast({ title: "Validation error", description: "Title and Department are required.", variant: "destructive" });
      return;
    }

    const assignedEmployee = form.assignedToId ? employeeMap.get(form.assignedToId) : null;

    const payload: Record<string, unknown> = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      department: form.department,
      category: form.category.trim() || undefined,
      assignedToId: form.assignedToId || undefined,
      assignedToName: assignedEmployee ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}` : undefined,
      kpiDefinitionId: form.kpiDefinitionId || undefined,
      priority: form.priority,
      dueDate: form.dueDate || undefined,
      targetValue: form.targetValue ? parseFloat(form.targetValue) : undefined,
      actualValue: form.actualValue ? parseFloat(form.actualValue) : undefined,
      remarks: form.remarks.trim() || undefined,
    };

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: payload });
    } else {
      payload.status = "OPEN";
      createMutation.mutate(payload);
    }
  }

  function handleStatusChange(item: ActionItem, newStatus: string) {
    const data: Record<string, unknown> = { status: newStatus };
    if (newStatus === "COMPLETED") {
      data.completedDate = todayStr();
    }
    updateMutation.mutate({ id: item.id, data });
  }

  function getDisplayStatus(item: ActionItem): string {
    if (item.dueDate && item.dueDate < todayStr() && item.status !== "COMPLETED") {
      return "OVERDUE";
    }
    return item.status;
  }

  function getEmployeeName(id: string | null) {
    if (!id) return "-";
    const emp = employeeMap.get(id);
    return emp ? `${emp.firstName} ${emp.lastName}` : id;
  }

  const categorySuggestions = form.department ? (CATEGORY_SUGGESTIONS[form.department] || []) : [];

  const tabContent = (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <Card key={i} className="border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid="card-total-tasks">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                    <p className="text-3xl font-bold" data-testid="text-total-tasks">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">
                      {activeDept === "All" ? "All departments" : activeDept}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-500/20 flex-shrink-0">
                    <ClipboardList className="w-5 h-5 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid="card-open-tasks">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">Open</p>
                    <p className="text-3xl font-bold text-emerald-500" data-testid="text-open-tasks">{stats.open}</p>
                    <p className="text-xs text-muted-foreground">In progress or pending</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/20 flex-shrink-0">
                    <Clock className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid="card-overdue-tasks">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                    <p className="text-3xl font-bold text-red-500" data-testid="text-overdue-tasks">{stats.overdue}</p>
                    <p className="text-xs text-muted-foreground">Past due date</p>
                  </div>
                  <div className="p-3 rounded-xl bg-red-500/20 flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid="card-completed-tasks">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-3xl font-bold text-emerald-500" data-testid="text-completed-tasks">{stats.completed}</p>
                    <p className="text-xs text-muted-foreground">Tasks done</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/20 flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {isLoading ? (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-6 space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      ) : actionItems.length === 0 ? (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-12 text-center">
            <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground" data-testid="text-empty-state">
              No action items found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Create a new task to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-0">
            <Table data-testid="table-action-items">
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {actionItems.map((item) => {
                  const displayStatus = getDisplayStatus(item);
                  return (
                    <TableRow key={item.id} data-testid={`row-action-${item.id}`}>
                      <TableCell className="font-medium" data-testid={`text-title-${item.id}`}>
                        {item.title}
                      </TableCell>
                      <TableCell data-testid={`text-dept-${item.id}`}>{item.department}</TableCell>
                      <TableCell data-testid={`text-assigned-${item.id}`}>
                        {item.assignedToName || getEmployeeName(item.assignedToId)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={PRIORITY_CLASSES[item.priority] || ""} data-testid={`badge-priority-${item.id}`}>
                          {item.priority}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-due-${item.id}`}>
                        {item.dueDate || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={STATUS_CLASSES[displayStatus] || ""} data-testid={`badge-status-${item.id}`}>
                          {displayStatus.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 flex-wrap">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEditDialog(item)}
                            data-testid={`button-edit-${item.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Select
                            value={item.status}
                            onValueChange={(val) => handleStatusChange(item, val)}
                          >
                            <SelectTrigger className="w-[130px]" data-testid={`select-status-${item.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {STATUSES.map((s) => (
                                <SelectItem key={s} value={s} data-testid={`option-status-${s}-${item.id}`}>
                                  {s.replace("_", " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteMutation.mutate(item.id)}
                            data-testid={`button-delete-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Action Board
          </h1>
          <p className="text-muted-foreground mt-1">
            Assign tasks and track daily actions across departments
          </p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-new-task">
          <Plus className="w-4 h-4 mr-2" />
          New Task
        </Button>
      </div>

      <Tabs value={activeDept} onValueChange={setActiveDept} data-testid="tabs-department">
        <TabsList className="flex flex-wrap gap-1" data-testid="tabslist-department">
          <TabsTrigger value="All" data-testid="tab-all">All</TabsTrigger>
          {DEPARTMENTS.map((dept) => (
            <TabsTrigger key={dept} value={dept} data-testid={`tab-${dept.toLowerCase()}`}>
              {dept}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={activeDept} className="mt-4">
          {tabContent}
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); else setDialogOpen(true); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-task-form">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              {editingItem ? "Edit Task" : "New Task"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Enter task title"
                data-testid="input-title"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Task description"
                data-testid="input-description"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Department *</label>
                <Select
                  value={form.department}
                  onValueChange={(val) => setForm({ ...form, department: val, category: "", kpiDefinitionId: "" })}
                >
                  <SelectTrigger data-testid="select-department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((dept) => (
                      <SelectItem key={dept} value={dept} data-testid={`option-dept-${dept.toLowerCase()}`}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Category</label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm({ ...form, category: val })}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categorySuggestions.map((cat) => (
                      <SelectItem key={cat} value={cat} data-testid={`option-cat-${cat.replace(/\s+/g, "-").toLowerCase()}`}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Assigned To</label>
                <Select
                  value={form.assignedToId}
                  onValueChange={(val) => setForm({ ...form, assignedToId: val })}
                >
                  <SelectTrigger data-testid="select-assigned-to">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id} data-testid={`option-emp-${emp.id}`}>
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Linked KPI</label>
                <Select
                  value={form.kpiDefinitionId}
                  onValueChange={(val) => setForm({ ...form, kpiDefinitionId: val })}
                >
                  <SelectTrigger data-testid="select-kpi">
                    <SelectValue placeholder="Select KPI (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {kpiDefinitions.map((kpi) => (
                      <SelectItem key={kpi.id} value={kpi.id} data-testid={`option-kpi-${kpi.id}`}>
                        {kpi.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Priority</label>
                <Select
                  value={form.priority}
                  onValueChange={(val) => setForm({ ...form, priority: val })}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p} data-testid={`option-priority-${p.toLowerCase()}`}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Due Date</label>
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  data-testid="input-due-date"
                />
              </div>
            </div>
            {form.kpiDefinitionId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Target Value</label>
                  <Input
                    type="number"
                    value={form.targetValue}
                    onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                    placeholder="Target value"
                    data-testid="input-target-value"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Actual Value</label>
                  <Input
                    type="number"
                    value={form.actualValue}
                    onChange={(e) => setForm({ ...form, actualValue: e.target.value })}
                    placeholder="Actual value"
                    data-testid="input-actual-value"
                  />
                </div>
              </div>
            )}
            <div className="grid gap-2">
              <label className="text-sm font-medium">Remarks</label>
              <Textarea
                value={form.remarks}
                onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                placeholder="Additional notes"
                data-testid="input-remarks"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editingItem
                  ? "Update Task"
                  : "Create Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}