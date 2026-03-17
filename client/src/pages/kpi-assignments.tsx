import { usePermissions } from "@/hooks/use-permissions";
import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Target, Plus, Award, Crown, Medal, BookOpen, Users, BarChart3, TrendingUp, ChevronDown, ChevronRight, Trash2, Edit } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KpiDefinition, UserKpiAssignment, Employee, User } from "@shared/schema";

const DEPARTMENTS = ["Marketing", "Production", "Quality", "Maintenance", "Finance", "HR"] as const;
const UNITS = ["%", "Count", "Hours", "Days", "INR", "Units", "Score"] as const;
const FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY", "QUARTERLY"] as const;
const PERIODS = ["DAILY", "WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"] as const;

interface ScorecardData {
  userScores: Array<{
    userId: string;
    userName: string;
    employeeName: string;
    department: string;
    kpis: Array<{ kpiName: string; target: number; actual: number; unit: string; achievement: number }>;
    tasksAssigned: number;
    tasksCompleted: number;
    tasksOverdue: number;
    overallAchievement: number;
  }>;
  departmentSummary: Array<{
    department: string;
    totalUsers: number;
    avgAchievement: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
  }>;
}

function getAchievementColor(value: number) {
  if (value >= 90) return "bg-emerald-500/20 text-emerald-500 border-emerald-500/30";
  if (value >= 70) return "bg-amber-500/20 text-amber-500 border-amber-500/30";
  return "bg-red-500/20 text-red-500 border-red-500/30";
}

function getProgressColor(value: number) {
  if (value >= 90) return "bg-emerald-500";
  if (value >= 70) return "bg-amber-500";
  return "bg-red-500";
}

function RankIndicator({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="w-4 h-4 text-amber-400 inline-block mr-1" />;
  if (rank === 2) return <Medal className="w-4 h-4 text-slate-400 inline-block mr-1" />;
  if (rank === 3) return <Medal className="w-4 h-4 text-amber-600 inline-block mr-1" />;
  return null;
}

interface KpiFormState {
  name: string;
  description: string;
  department: string;
  category: string;
  targetValue: string;
  unit: string;
  frequency: string;
}

interface AssignmentFormState {
  userId: string;
  employeeId: string;
  kpiDefinitionId: string;
  targetValue: string;
  period: string;
  startDate: string;
  endDate: string;
}

const defaultKpiForm = (): KpiFormState => ({
  name: "",
  description: "",
  department: "",
  category: "",
  targetValue: "",
  unit: "",
  frequency: "MONTHLY",
});

const defaultAssignmentForm = (): AssignmentFormState => ({
  userId: "",
  employeeId: "",
  kpiDefinitionId: "",
  targetValue: "",
  period: "MONTHLY",
  startDate: "",
  endDate: "",
});

function KpiLibraryTab() {
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const [deptFilter, setDeptFilter] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editingKpi, setEditingKpi] = useState<KpiDefinition | null>(null);
  const [form, setForm] = useState<KpiFormState>(defaultKpiForm());

  const { data: kpis = [], isLoading } = useQuery<KpiDefinition[]>({
    queryKey: ["/api/kpi-definitions"],
  });

  const filtered = useMemo(() => {
    if (deptFilter === "all") return kpis;
    return kpis.filter((k) => k.department === deptFilter);
  }, [kpis, deptFilter]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/kpi-definitions", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kpi-definitions"] });
      closeDialog();
      toast({ title: "KPI created", description: "KPI definition has been added." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/kpi-definitions/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kpi-definitions"] });
      closeDialog();
      toast({ title: "KPI updated", description: "KPI definition has been updated." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/kpi-definitions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kpi-definitions"] });
      toast({ title: "KPI deleted", description: "KPI definition has been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const closeDialog = () => {
    setShowDialog(false);
    setEditingKpi(null);
    setForm(defaultKpiForm());
  };

  const openCreate = () => {
    setEditingKpi(null);
    setForm(defaultKpiForm());
    setShowDialog(true);
  };

  const openEdit = (kpi: KpiDefinition) => {
    setEditingKpi(kpi);
    setForm({
      name: kpi.name,
      description: kpi.description ?? "",
      department: kpi.department,
      category: kpi.category,
      targetValue: kpi.targetValue ?? "",
      unit: kpi.unit,
      frequency: kpi.frequency,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!form.name || !form.department || !form.category || !form.unit) {
      toast({ title: "Validation error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    const payload: Record<string, unknown> = {
      name: form.name,
      description: form.description || undefined,
      department: form.department,
      category: form.category,
      targetValue: form.targetValue ? parseFloat(form.targetValue) : undefined,
      unit: form.unit,
      frequency: form.frequency,
    };
    if (editingKpi) {
      updateMutation.mutate({ id: editingKpi.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-kpi-dept-filter">
              <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hasPermission("KPI_ASSIGNMENTS", "CREATE") && (
          <Button onClick={openCreate} data-testid="button-add-kpi">
  
          <Plus className="w-4 h-4 mr-2" />
          Add KPI
        </Button>
        )}
      </div>

      <Card className="border-0 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-muted-foreground" data-testid="text-no-kpis">No KPI definitions found</p>
              <p className="text-sm text-muted-foreground mt-1">Create your first KPI definition to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Frequency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((kpi) => (
                  <TableRow key={kpi.id} data-testid={`row-kpi-${kpi.id}`}>
                    <TableCell className="font-medium" data-testid={`text-kpi-name-${kpi.id}`}>{kpi.name}</TableCell>
                    <TableCell data-testid={`text-kpi-dept-${kpi.id}`}>{kpi.department}</TableCell>
                    <TableCell data-testid={`text-kpi-category-${kpi.id}`}>{kpi.category}</TableCell>
                    <TableCell data-testid={`text-kpi-target-${kpi.id}`}>{kpi.targetValue ?? "-"}</TableCell>
                    <TableCell data-testid={`text-kpi-unit-${kpi.id}`}>{kpi.unit}</TableCell>
                    <TableCell data-testid={`text-kpi-frequency-${kpi.id}`}>{kpi.frequency}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={kpi.isActive ? "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" : "bg-red-500/20 text-red-500 border-red-500/30"}
                        data-testid={`badge-kpi-status-${kpi.id}`}
                      >
                        {kpi.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(kpi)} data-testid={`button-edit-kpi-${kpi.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(kpi.id)} data-testid={`button-delete-kpi-${kpi.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-2xl" data-testid="dialog-kpi-form">
          <DialogHeader>
            <DialogTitle data-testid="text-kpi-dialog-title">{editingKpi ? "Edit KPI Definition" : "Create KPI Definition"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name *</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. On-time Delivery Rate"
                data-testid="input-kpi-name"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe this KPI..."
                data-testid="input-kpi-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Department *</label>
                <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                  <SelectTrigger data-testid="select-kpi-department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Category *</label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Efficiency"
                  data-testid="input-kpi-category"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Default Target</label>
                <Input
                  type="number"
                  value={form.targetValue}
                  onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                  placeholder="0"
                  data-testid="input-kpi-target"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Unit *</label>
                <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
                  <SelectTrigger data-testid="select-kpi-unit">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Frequency</label>
                <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                  <SelectTrigger data-testid="select-kpi-frequency">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {FREQUENCIES.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-kpi">Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-kpi"
            >
              {editingKpi ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AssignmentsTab() {
  const { toast } = useToast();
  const [userFilter, setUserFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<UserKpiAssignment | null>(null);
  const [form, setForm] = useState<AssignmentFormState>(defaultAssignmentForm());

  const { data: assignments = [], isLoading } = useQuery<UserKpiAssignment[]>({
    queryKey: ["/api/user-kpi-assignments"],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: kpis = [] } = useQuery<KpiDefinition[]>({
    queryKey: ["/api/kpi-definitions"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const userMap = useMemo(() => {
    const map = new Map<string, User>();
    users.forEach((u) => map.set(u.id, u));
    return map;
  }, [users]);

  const kpiMap = useMemo(() => {
    const map = new Map<string, KpiDefinition>();
    kpis.forEach((k) => map.set(k.id, k));
    return map;
  }, [kpis]);

  const employeeMap = useMemo(() => {
    const map = new Map<string, Employee>();
    employees.forEach((e) => map.set(e.id, e));
    return map;
  }, [employees]);

  const filtered = useMemo(() => {
    let result = assignments;
    if (userFilter !== "all") {
      result = result.filter((a) => a.userId === userFilter);
    }
    if (deptFilter !== "all") {
      result = result.filter((a) => {
        const kpi = kpiMap.get(a.kpiDefinitionId);
        return kpi?.department === deptFilter;
      });
    }
    return result;
  }, [assignments, userFilter, deptFilter, kpiMap]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/user-kpi-assignments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-kpi-assignments"] });
      closeDialog();
      toast({ title: "KPI assigned", description: "KPI has been assigned to the user." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/user-kpi-assignments/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-kpi-assignments"] });
      closeDialog();
      toast({ title: "Assignment updated", description: "KPI assignment has been updated." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/user-kpi-assignments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-kpi-assignments"] });
      toast({ title: "Assignment deleted", description: "KPI assignment has been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const closeDialog = () => {
    setShowDialog(false);
    setEditingAssignment(null);
    setForm(defaultAssignmentForm());
  };

  const openCreate = () => {
    setEditingAssignment(null);
    setForm(defaultAssignmentForm());
    setShowDialog(true);
  };

  const openEdit = (assignment: UserKpiAssignment) => {
    setEditingAssignment(assignment);
    setForm({
      userId: assignment.userId,
      employeeId: assignment.employeeId ?? "",
      kpiDefinitionId: assignment.kpiDefinitionId,
      targetValue: String(assignment.targetValue),
      period: assignment.period,
      startDate: assignment.startDate ?? "",
      endDate: assignment.endDate ?? "",
    });
    setShowDialog(true);
  };

  const handleUserChange = (userId: string) => {
    const user = userMap.get(userId);
    setForm((prev) => ({
      ...prev,
      userId,
      employeeId: user?.employeeId ?? prev.employeeId,
    }));
  };

  const handleSubmit = () => {
    if (!form.userId || !form.kpiDefinitionId || !form.targetValue) {
      toast({ title: "Validation error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }
    const payload: Record<string, unknown> = {
      userId: form.userId,
      employeeId: form.employeeId || undefined,
      kpiDefinitionId: form.kpiDefinitionId,
      targetValue: parseFloat(form.targetValue),
      period: form.period,
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
    };
    if (editingAssignment) {
      updateMutation.mutate({ id: editingAssignment.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const getUserName = (userId: string) => {
    const user = userMap.get(userId);
    return user?.username ?? userId;
  };

  const getEmployeeName = (employeeId: string | null) => {
    if (!employeeId) return "-";
    const emp = employeeMap.get(employeeId);
    return emp ? `${emp.firstName} ${emp.lastName}` : employeeId;
  };

  const getKpiName = (kpiId: string) => {
    const kpi = kpiMap.get(kpiId);
    return kpi?.name ?? kpiId;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={userFilter} onValueChange={setUserFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-assignment-user-filter">
              <SelectValue placeholder="Filter by user" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id}>{u.username}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-assignment-dept-filter">
              <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openCreate} data-testid="button-assign-kpi">
          <Plus className="w-4 h-4 mr-2" />
          Assign KPI
        </Button>
      </div>

      <Card className="border-0 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-muted-foreground" data-testid="text-no-assignments">No KPI assignments found</p>
              <p className="text-sm text-muted-foreground mt-1">Assign KPIs to users to track their performance.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee / User</TableHead>
                  <TableHead>KPI Name</TableHead>
                  <TableHead>Target Value</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((a) => (
                  <TableRow key={a.id} data-testid={`row-assignment-${a.id}`}>
                    <TableCell data-testid={`text-assignment-user-${a.id}`}>
                      <div>
                        <span className="font-medium">{getUserName(a.userId)}</span>
                        {a.employeeId && (
                          <span className="block text-xs text-muted-foreground">{getEmployeeName(a.employeeId)}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium" data-testid={`text-assignment-kpi-${a.id}`}>{getKpiName(a.kpiDefinitionId)}</TableCell>
                    <TableCell data-testid={`text-assignment-target-${a.id}`}>{a.targetValue}</TableCell>
                    <TableCell data-testid={`text-assignment-period-${a.id}`}>{a.period}</TableCell>
                    <TableCell data-testid={`text-assignment-start-${a.id}`}>{a.startDate ?? "-"}</TableCell>
                    <TableCell data-testid={`text-assignment-end-${a.id}`}>{a.endDate ?? "-"}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={a.isActive ? "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" : "bg-red-500/20 text-red-500 border-red-500/30"}
                        data-testid={`badge-assignment-status-${a.id}`}
                      >
                        {a.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(a)} data-testid={`button-edit-assignment-${a.id}`}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(a.id)} data-testid={`button-delete-assignment-${a.id}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-2xl" data-testid="dialog-assignment-form">
          <DialogHeader>
            <DialogTitle data-testid="text-assignment-dialog-title">{editingAssignment ? "Edit KPI Assignment" : "Assign KPI to User"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">User *</label>
              <Select value={form.userId} onValueChange={handleUserChange}>
                <SelectTrigger data-testid="select-assignment-user">
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.username}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Employee (auto-filled)</label>
              <Input
                value={form.employeeId ? getEmployeeName(form.employeeId) : ""}
                readOnly
                className="bg-muted"
                data-testid="input-assignment-employee"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">KPI Definition *</label>
              <Select value={form.kpiDefinitionId} onValueChange={(v) => setForm({ ...form, kpiDefinitionId: v })}>
                <SelectTrigger data-testid="select-assignment-kpi">
                  <SelectValue placeholder="Select KPI" />
                </SelectTrigger>
                <SelectContent>
                  {kpis.filter((k) => k.isActive).map((k) => (
                    <SelectItem key={k.id} value={k.id}>{k.name} ({k.department})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Target Value *</label>
                <Input
                  type="number"
                  value={form.targetValue}
                  onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                  placeholder="0"
                  data-testid="input-assignment-target"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Period</label>
                <Select value={form.period} onValueChange={(v) => setForm({ ...form, period: v })}>
                  <SelectTrigger data-testid="select-assignment-period">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    {PERIODS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Start Date</label>
                <Input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  data-testid="input-assignment-start-date"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">End Date</label>
                <Input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  data-testid="input-assignment-end-date"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} data-testid="button-cancel-assignment">Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-assignment"
            >
              {editingAssignment ? "Update" : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ScorecardTab() {
  const [deptFilter, setDeptFilter] = useState("all");
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());

  const queryParams = deptFilter !== "all" ? `?department=${deptFilter}` : "";

  const { data: scorecard, isLoading } = useQuery<ScorecardData>({
    queryKey: ["/api/performance-scorecard", queryParams],
  });

  const userScores = scorecard?.userScores ?? [];
  const departmentSummary = scorecard?.departmentSummary ?? [];

  const rankedUsers = useMemo(() => {
    return [...userScores].sort((a, b) => b.overallAchievement - a.overallAchievement);
  }, [userScores]);

  const toggleExpand = (userId: string) => {
    setExpandedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-scorecard-dept-filter">
            <SelectValue placeholder="Filter by department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {DEPARTMENTS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="border-0 bg-card/50">
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {departmentSummary.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departmentSummary.map((dept) => {
                const clamped = Math.min(100, Math.max(0, dept.avgAchievement));
                return (
                  <Card key={dept.department} className="border-0 bg-card/50 backdrop-blur-sm" data-testid={`card-dept-summary-${dept.department}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">{dept.department}</p>
                          <p className="text-2xl font-bold mt-1" data-testid={`text-dept-achievement-${dept.department}`}>
                            {dept.avgAchievement.toFixed(1)}%
                          </p>
                        </div>
                        <Badge variant="outline" className={getAchievementColor(dept.avgAchievement)}>
                          {dept.avgAchievement >= 90 ? "On Track" : dept.avgAchievement >= 70 ? "Needs Attention" : "At Risk"}
                        </Badge>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2 overflow-hidden mb-3">
                        <div
                          className={`h-full rounded-full transition-all ${getProgressColor(dept.avgAchievement)}`}
                          style={{ width: `${clamped}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span data-testid={`text-dept-users-${dept.department}`}>{dept.totalUsers} users</span>
                        <span data-testid={`text-dept-tasks-${dept.department}`}>{dept.completedTasks}/{dept.totalTasks} tasks</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {rankedUsers.length === 0 ? (
            <Card className="border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium text-muted-foreground" data-testid="text-no-scorecard">No performance data available</p>
                <p className="text-sm text-muted-foreground mt-1">Assign KPIs to users to see their scorecard.</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 bg-card/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-lg font-semibold">User Performance</CardTitle>
                  <CardDescription>Ranked by overall achievement</CardDescription>
                </div>
                <Award className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">Rank</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>KPI Achievement</TableHead>
                      <TableHead>Tasks Completed</TableHead>
                      <TableHead>Tasks Overdue</TableHead>
                      <TableHead>Overall Score</TableHead>
                      <TableHead className="w-[40px]" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rankedUsers.map((user, index) => {
                      const rank = index + 1;
                      const isExpanded = expandedUsers.has(user.userId);
                      const clamped = Math.min(100, Math.max(0, user.overallAchievement));
                      return (
                        <>
                          <TableRow
                            key={user.userId}
                            className="cursor-pointer"
                            onClick={() => toggleExpand(user.userId)}
                            data-testid={`row-scorecard-${user.userId}`}
                          >
                            <TableCell data-testid={`text-rank-${user.userId}`}>
                              <div className="flex items-center">
                                <RankIndicator rank={rank} />
                                <span className="font-medium">{rank}</span>
                              </div>
                            </TableCell>
                            <TableCell data-testid={`text-scorecard-name-${user.userId}`}>
                              <div>
                                <span className="font-medium">{user.userName}</span>
                                {user.employeeName && (
                                  <span className="block text-xs text-muted-foreground">{user.employeeName}</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell data-testid={`text-scorecard-dept-${user.userId}`}>{user.department}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2 min-w-[120px]">
                                <div className="w-full bg-muted rounded-full h-2 overflow-hidden flex-1">
                                  <div
                                    className={`h-full rounded-full transition-all ${getProgressColor(user.overallAchievement)}`}
                                    style={{ width: `${clamped}%` }}
                                  />
                                </div>
                                <Badge
                                  variant="outline"
                                  className={getAchievementColor(user.overallAchievement)}
                                  data-testid={`badge-achievement-${user.userId}`}
                                >
                                  {user.overallAchievement.toFixed(1)}%
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell data-testid={`text-tasks-completed-${user.userId}`}>
                              {user.tasksCompleted}/{user.tasksAssigned}
                            </TableCell>
                            <TableCell data-testid={`text-tasks-overdue-${user.userId}`}>
                              {user.tasksOverdue > 0 ? (
                                <Badge variant="outline" className="bg-red-500/20 text-red-500 border-red-500/30">
                                  {user.tasksOverdue}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">0</span>
                              )}
                            </TableCell>
                            <TableCell data-testid={`text-overall-score-${user.userId}`}>
                              <span className="font-bold">{user.overallAchievement.toFixed(1)}%</span>
                            </TableCell>
                            <TableCell>
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                              )}
                            </TableCell>
                          </TableRow>
                          {isExpanded && user.kpis.length > 0 && (
                            <TableRow key={`${user.userId}-kpis`} data-testid={`row-kpi-breakdown-${user.userId}`}>
                              <TableCell colSpan={8} className="p-0">
                                <div className="bg-muted/30 p-4">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>KPI Name</TableHead>
                                        <TableHead>Target</TableHead>
                                        <TableHead>Actual</TableHead>
                                        <TableHead>Unit</TableHead>
                                        <TableHead>Achievement</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {user.kpis.map((kpi, ki) => (
                                        <TableRow key={ki} data-testid={`row-kpi-detail-${user.userId}-${ki}`}>
                                          <TableCell className="font-medium">{kpi.kpiName}</TableCell>
                                          <TableCell>{kpi.target}</TableCell>
                                          <TableCell>{kpi.actual}</TableCell>
                                          <TableCell>{kpi.unit}</TableCell>
                                          <TableCell>
                                            <Badge
                                              variant="outline"
                                              className={getAchievementColor(kpi.achievement)}
                                            >
                                              {kpi.achievement.toFixed(1)}%
                                            </Badge>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export default function KpiAssignmentsPage() {
  const { hasPermission } = usePermissions();
  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            KPI Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Define KPIs, assign to users, and track performance
          </p>
        </div>
      </div>

      <Tabs defaultValue="library" data-testid="tabs-kpi-management">
        <TabsList data-testid="tabs-list-kpi">
          <TabsTrigger value="library" data-testid="tab-kpi-library">
            <BookOpen className="w-4 h-4 mr-2" />
            KPI Library
          </TabsTrigger>
          <TabsTrigger value="assignments" data-testid="tab-assignments">
            <Users className="w-4 h-4 mr-2" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="scorecard" data-testid="tab-scorecard">
            <TrendingUp className="w-4 h-4 mr-2" />
            Scorecard
          </TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="mt-4">
          <KpiLibraryTab />
        </TabsContent>
        <TabsContent value="assignments" className="mt-4">
          <AssignmentsTab />
        </TabsContent>
        <TabsContent value="scorecard" className="mt-4">
          <ScorecardTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}