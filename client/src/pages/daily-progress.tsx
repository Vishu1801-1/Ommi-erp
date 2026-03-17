import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
  CalendarDays,
  ListChecks,
  CheckCircle2,
  Activity,
  ShieldCheck,
  Pencil,
  Play,
  CircleCheck,
  Trash2,
  ClipboardList,
} from "lucide-react";
import type { DailyProgressEntry, Employee, Product } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const OPERATION_TYPES = [
  "CUTTING",
  "HEATING",
  "FORGING",
  "HEAT_TREATMENT",
  "MACHINING",
  "TRIMMING",
  "SHOT_BLASTING",
  "INSPECTION",
] as const;

const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"] as const;

const STATUSES = ["QUEUED", "IN_PROGRESS", "COMPLETED", "ON_HOLD"] as const;

const OPERATION_COLORS: Record<string, string> = {
  CUTTING: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  HEATING: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  FORGING: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  HEAT_TREATMENT: "bg-red-500/20 text-red-400 border-red-500/30",
  MACHINING: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  TRIMMING: "bg-green-500/20 text-green-400 border-green-500/30",
  SHOT_BLASTING: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  INSPECTION: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
};

const STATUS_VARIANTS: Record<string, string> = {
  QUEUED: "border-muted-foreground/30 text-muted-foreground",
  IN_PROGRESS: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  COMPLETED: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  ON_HOLD: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "border-muted-foreground/30 text-muted-foreground",
  NORMAL: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  HIGH: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  URGENT: "bg-red-500/20 text-red-400 border-red-500/30",
};

interface NewEntryForm {
  entryDate: string;
  operatorId: string;
  supervisorId: string;
  operationType: string;
  workOrderId: string;
  productId: string;
  machineName: string;
  targetQuantity: string;
  strokesPerPiece: string;
  priority: string;
  remarks: string;
}

interface UpdateEntryForm {
  completedQuantity: string;
  goodQuantity: string;
  scrapQuantity: string;
  reworkQuantity: string;
  strokesActual: string;
  status: string;
  downtimeMinutes: string;
  downtimeReason: string;
  remarks: string;
}

const todayStr = () => new Date().toISOString().split("T")[0];

const defaultNewEntry = (): NewEntryForm => ({
  entryDate: todayStr(),
  operatorId: "",
  supervisorId: "",
  operationType: "",
  workOrderId: "",
  productId: "",
  machineName: "",
  targetQuantity: "",
  strokesPerPiece: "",
  priority: "NORMAL",
  remarks: "",
});

const defaultUpdateEntry = (entry?: DailyProgressEntry): UpdateEntryForm => ({
  completedQuantity: String(entry?.completedQuantity ?? 0),
  goodQuantity: String(entry?.goodQuantity ?? 0),
  scrapQuantity: String(entry?.scrapQuantity ?? 0),
  reworkQuantity: String(entry?.reworkQuantity ?? 0),
  strokesActual: String(entry?.strokesActual ?? 0),
  status: entry?.status ?? "QUEUED",
  downtimeMinutes: String(entry?.downtimeMinutes ?? 0),
  downtimeReason: entry?.downtimeReason ?? "",
  remarks: entry?.remarks ?? "",
});

export default function DailyProgressPage() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DailyProgressEntry | null>(null);
  const [newForm, setNewForm] = useState<NewEntryForm>(defaultNewEntry());
  const [updateForm, setUpdateForm] = useState<UpdateEntryForm>(defaultUpdateEntry());

  const { data: entries = [], isLoading } = useQuery<DailyProgressEntry[]>({
    queryKey: ["/api/daily-progress", `?date=${selectedDate}`],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: workOrders = [] } = useQuery<any[]>({
    queryKey: ["/api/work-orders"],
  });

  const employeeMap = useMemo(() => {
    const map = new Map<string, Employee>();
    employees.forEach((e) => map.set(e.id, e));
    return map;
  }, [employees]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const stats = useMemo(() => {
    const total = entries.length;
    const completed = entries.filter((e) => e.status === "COMPLETED").length;
    const totalStrokes = entries.reduce((s, e) => s + (e.strokesActual ?? 0), 0);
    const totalGood = entries.reduce((s, e) => s + (e.goodQuantity ?? 0), 0);
    const totalProduced = entries.reduce((s, e) => s + (e.completedQuantity ?? 0), 0);
    const qualityRate = totalProduced > 0 ? Math.round((totalGood / totalProduced) * 100) : 0;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, completionRate, totalStrokes, qualityRate, totalGood, totalProduced };
  }, [entries]);

  const generateEntryNumber = () => {
    const dateStr = newForm.entryDate.replace(/-/g, "");
    const existingForDate = entries.filter((e) => e.entryDate === newForm.entryDate);
    const seq = String(existingForDate.length + 1).padStart(3, "0");
    return `DPE-${dateStr}-${seq}`;
  };

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/daily-progress", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-progress"] });
      setShowNewDialog(false);
      setNewForm(defaultNewEntry());
      toast({ title: "Entry created", description: "Daily progress entry added to the queue." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PATCH", `/api/daily-progress/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-progress"] });
      setShowUpdateDialog(false);
      setEditingEntry(null);
      toast({ title: "Entry updated", description: "Progress has been updated." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/daily-progress/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-progress"] });
      toast({ title: "Entry deleted", description: "Entry removed from the queue." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleProductChange = (productId: string) => {
    setNewForm((prev) => {
      const product = productMap.get(productId);
      const strokesPerPiece = product?.strokesPerPiece ? String(product.strokesPerPiece) : prev.strokesPerPiece;
      return { ...prev, productId, strokesPerPiece };
    });
  };

  const handleCreateSubmit = () => {
    const maxSeq = entries
      .filter((e) => e.entryDate === newForm.entryDate)
      .reduce((max, e) => Math.max(max, e.fifoSequence ?? 0), 0);

    const targetQty = parseInt(newForm.targetQuantity) || 0;
    const spp = parseInt(newForm.strokesPerPiece) || 0;

    createMutation.mutate({
      entryNumber: generateEntryNumber(),
      entryDate: newForm.entryDate,
      operatorId: newForm.operatorId,
      supervisorId: newForm.supervisorId || undefined,
      operationType: newForm.operationType,
      workOrderId: newForm.workOrderId || undefined,
      productId: newForm.productId || undefined,
      machineName: newForm.machineName || undefined,
      targetQuantity: targetQty,
      strokesPerPiece: spp,
      strokesTarget: targetQty * spp,
      fifoSequence: maxSeq + 1,
      priority: newForm.priority,
      status: "QUEUED",
      remarks: newForm.remarks || undefined,
    });
  };

  const handleUpdateSubmit = () => {
    if (!editingEntry) return;
    updateMutation.mutate({
      id: editingEntry.id,
      data: {
        completedQuantity: parseInt(updateForm.completedQuantity) || 0,
        goodQuantity: parseInt(updateForm.goodQuantity) || 0,
        scrapQuantity: parseInt(updateForm.scrapQuantity) || 0,
        reworkQuantity: parseInt(updateForm.reworkQuantity) || 0,
        strokesActual: parseInt(updateForm.strokesActual) || 0,
        status: updateForm.status,
        downtimeMinutes: parseInt(updateForm.downtimeMinutes) || 0,
        downtimeReason: updateForm.downtimeReason || undefined,
        remarks: updateForm.remarks || undefined,
      },
    });
  };

  const handleStartEntry = (entry: DailyProgressEntry) => {
    updateMutation.mutate({
      id: entry.id,
      data: { status: "IN_PROGRESS", startTime: new Date().toISOString() },
    });
  };

  const handleCompleteEntry = (entry: DailyProgressEntry) => {
    updateMutation.mutate({
      id: entry.id,
      data: { status: "COMPLETED", endTime: new Date().toISOString() },
    });
  };

  const openUpdateDialog = (entry: DailyProgressEntry) => {
    setEditingEntry(entry);
    setUpdateForm(defaultUpdateEntry(entry));
    setShowUpdateDialog(true);
  };

  const getOperatorName = (id: string | null) => {
    if (!id) return "-";
    const emp = employeeMap.get(id);
    return emp ? `${emp.firstName} ${emp.lastName}` : id;
  };

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const prod = productMap.get(id);
    return prod ? prod.partName : id;
  };

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Daily Progress Tracker
          </h1>
          <p className="text-muted-foreground mt-1">
            FIFO-based task queue with operation tracking
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-44"
            data-testid="input-date-filter"
          />
          <Button
            onClick={() => {
              setNewForm(defaultNewEntry());
              setShowNewDialog(true);
            }}
            data-testid="button-new-entry"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Entry
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-0 bg-gradient-to-br from-blue-500/20 to-blue-600/5" data-testid="card-kpi-total">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                  <p className="text-3xl font-bold" data-testid="text-kpi-total-value">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">for {selectedDate}</p>
                </div>
                <div className="p-3 rounded-md bg-blue-500/20">
                  <ListChecks className="w-5 h-5 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-emerald-500/20 to-emerald-600/5" data-testid="card-kpi-completed">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Completed</p>
                  <p className="text-3xl font-bold" data-testid="text-kpi-completed-value">{stats.completed}</p>
                  <p className="text-xs text-muted-foreground">{stats.completionRate}% completion rate</p>
                </div>
                <div className="p-3 rounded-md bg-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-emerald-500/20 to-emerald-600/5" data-testid="card-kpi-strokes">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Total Strokes</p>
                  <p className="text-3xl font-bold" data-testid="text-kpi-strokes-value">{stats.totalStrokes.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">actual strokes today</p>
                </div>
                <div className="p-3 rounded-md bg-emerald-500/20">
                  <Activity className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 bg-gradient-to-br from-amber-500/20 to-amber-600/5" data-testid="card-kpi-quality">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Quality Rate</p>
                  <p className="text-3xl font-bold" data-testid="text-kpi-quality-value">{stats.qualityRate}%</p>
                  <p className="text-xs text-muted-foreground">{stats.totalGood}/{stats.totalProduced} good</p>
                </div>
                <div className="p-3 rounded-md bg-amber-500/20">
                  <ShieldCheck className="w-5 h-5 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
              <ClipboardList className="w-12 h-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-semibold">No entries for this date</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                Create a new daily progress entry to start tracking production tasks.
              </p>
              <Button
                className="mt-4"
                onClick={() => {
                  setNewForm(defaultNewEntry());
                  setShowNewDialog(true);
                }}
                data-testid="button-empty-new-entry"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Entry
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-14">#</TableHead>
                    <TableHead>Operator</TableHead>
                    <TableHead>Operation</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Target/Done</TableHead>
                    <TableHead>Strokes</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => {
                    const strokesPct =
                      entry.strokesTarget && entry.strokesTarget > 0
                        ? Math.min(100, Math.round(((entry.strokesActual ?? 0) / entry.strokesTarget) * 100))
                        : 0;
                    return (
                      <TableRow key={entry.id} data-testid={`row-entry-${entry.id}`}>
                        <TableCell className="font-mono text-sm" data-testid={`text-fifo-${entry.id}`}>
                          {entry.fifoSequence}
                        </TableCell>
                        <TableCell data-testid={`text-operator-${entry.id}`}>
                          {getOperatorName(entry.operatorId)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`${OPERATION_COLORS[entry.operationType] || ""} font-medium no-default-hover-elevate no-default-active-elevate`}
                            data-testid={`badge-operation-${entry.id}`}
                          >
                            {entry.operationType.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[160px] truncate" data-testid={`text-product-${entry.id}`}>
                          {getProductName(entry.productId ?? null)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm" data-testid={`text-qty-${entry.id}`}>
                          {entry.completedQuantity ?? 0} / {entry.targetQuantity}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1 min-w-[100px]">
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>{entry.strokesActual ?? 0}</span>
                              <span>{entry.strokesTarget ?? 0}</span>
                            </div>
                            <Progress value={strokesPct} className="h-1.5" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`${PRIORITY_COLORS[entry.priority ?? "NORMAL"] || ""} text-xs no-default-hover-elevate no-default-active-elevate`}
                            data-testid={`badge-priority-${entry.id}`}
                          >
                            {entry.priority ?? "NORMAL"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`${STATUS_VARIANTS[entry.status ?? "QUEUED"] || ""} font-medium no-default-hover-elevate no-default-active-elevate`}
                            data-testid={`badge-status-${entry.id}`}
                          >
                            {(entry.status ?? "QUEUED").replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openUpdateDialog(entry)}
                              data-testid={`button-edit-${entry.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            {entry.status === "QUEUED" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleStartEntry(entry)}
                                data-testid={`button-start-${entry.id}`}
                              >
                                <Play className="w-4 h-4 text-blue-500" />
                              </Button>
                            )}
                            {entry.status === "IN_PROGRESS" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCompleteEntry(entry)}
                                data-testid={`button-complete-${entry.id}`}
                              >
                                <CircleCheck className="w-4 h-4 text-emerald-500" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                if (confirm("Delete this entry?")) {
                                  deleteMutation.mutate(entry.id);
                                }
                              }}
                              data-testid={`button-delete-${entry.id}`}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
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
      </Card>

      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Daily Progress Entry</DialogTitle>
            <DialogDescription>Add a new task to the FIFO queue</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Entry Date</Label>
              <Input
                type="date"
                value={newForm.entryDate}
                onChange={(e) => setNewForm((p) => ({ ...p, entryDate: e.target.value }))}
                data-testid="input-new-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Operation Type</Label>
              <Select
                value={newForm.operationType}
                onValueChange={(v) => setNewForm((p) => ({ ...p, operationType: v }))}
              >
                <SelectTrigger data-testid="select-new-operation">
                  <SelectValue placeholder="Select operation" />
                </SelectTrigger>
                <SelectContent>
                  {OPERATION_TYPES.map((op) => (
                    <SelectItem key={op} value={op}>
                      {op.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Operator</Label>
              <Select
                value={newForm.operatorId}
                onValueChange={(v) => setNewForm((p) => ({ ...p, operatorId: v }))}
              >
                <SelectTrigger data-testid="select-new-operator">
                  <SelectValue placeholder="Select operator" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Supervisor</Label>
              <Select
                value={newForm.supervisorId}
                onValueChange={(v) => setNewForm((p) => ({ ...p, supervisorId: v }))}
              >
                <SelectTrigger data-testid="select-new-supervisor">
                  <SelectValue placeholder="Select supervisor" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Work Order (optional)</Label>
              <Select
                value={newForm.workOrderId}
                onValueChange={(v) => setNewForm((p) => ({ ...p, workOrderId: v }))}
              >
                <SelectTrigger data-testid="select-new-work-order">
                  <SelectValue placeholder="Select work order" />
                </SelectTrigger>
                <SelectContent>
                  {workOrders.map((wo: any) => (
                    <SelectItem key={wo.id} value={wo.id}>
                      {wo.orderNumber || wo.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Product</Label>
              <Select
                value={newForm.productId}
                onValueChange={handleProductChange}
              >
                <SelectTrigger data-testid="select-new-product">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((prod) => (
                    <SelectItem key={prod.id} value={prod.id}>
                      {prod.partName} ({prod.partNumber})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Machine Name</Label>
              <Input
                value={newForm.machineName}
                onChange={(e) => setNewForm((p) => ({ ...p, machineName: e.target.value }))}
                placeholder="e.g. Hammer #3"
                data-testid="input-new-machine"
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={newForm.priority}
                onValueChange={(v) => setNewForm((p) => ({ ...p, priority: v }))}
              >
                <SelectTrigger data-testid="select-new-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Target Quantity</Label>
              <Input
                type="number"
                value={newForm.targetQuantity}
                onChange={(e) => setNewForm((p) => ({ ...p, targetQuantity: e.target.value }))}
                placeholder="0"
                data-testid="input-new-target-qty"
              />
            </div>
            <div className="space-y-2">
              <Label>Strokes Per Piece</Label>
              <Input
                type="number"
                value={newForm.strokesPerPiece}
                onChange={(e) => setNewForm((p) => ({ ...p, strokesPerPiece: e.target.value }))}
                placeholder="0"
                data-testid="input-new-strokes-per-piece"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <Label>
                Calculated Strokes Target:{" "}
                <span className="font-bold text-primary">
                  {(parseInt(newForm.targetQuantity) || 0) * (parseInt(newForm.strokesPerPiece) || 0)}
                </span>
              </Label>
            </div>
            <div className="sm:col-span-2 space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={newForm.remarks}
                onChange={(e) => setNewForm((p) => ({ ...p, remarks: e.target.value }))}
                placeholder="Optional notes..."
                data-testid="input-new-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewDialog(false)} data-testid="button-cancel-new">
              Cancel
            </Button>
            <Button
              onClick={handleCreateSubmit}
              disabled={!newForm.operatorId || !newForm.operationType || createMutation.isPending}
              data-testid="button-submit-new"
            >
              {createMutation.isPending ? "Creating..." : "Create Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Progress</DialogTitle>
            <DialogDescription>
              {editingEntry?.entryNumber} - {editingEntry?.operationType?.replace(/_/g, " ")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Completed Quantity</Label>
              <Input
                type="number"
                value={updateForm.completedQuantity}
                onChange={(e) => setUpdateForm((p) => ({ ...p, completedQuantity: e.target.value }))}
                data-testid="input-update-completed-qty"
              />
            </div>
            <div className="space-y-2">
              <Label>Good Quantity</Label>
              <Input
                type="number"
                value={updateForm.goodQuantity}
                onChange={(e) => setUpdateForm((p) => ({ ...p, goodQuantity: e.target.value }))}
                data-testid="input-update-good-qty"
              />
            </div>
            <div className="space-y-2">
              <Label>Scrap Quantity</Label>
              <Input
                type="number"
                value={updateForm.scrapQuantity}
                onChange={(e) => setUpdateForm((p) => ({ ...p, scrapQuantity: e.target.value }))}
                data-testid="input-update-scrap-qty"
              />
            </div>
            <div className="space-y-2">
              <Label>Rework Quantity</Label>
              <Input
                type="number"
                value={updateForm.reworkQuantity}
                onChange={(e) => setUpdateForm((p) => ({ ...p, reworkQuantity: e.target.value }))}
                data-testid="input-update-rework-qty"
              />
            </div>
            <div className="space-y-2">
              <Label>Strokes Actual</Label>
              <Input
                type="number"
                value={updateForm.strokesActual}
                onChange={(e) => setUpdateForm((p) => ({ ...p, strokesActual: e.target.value }))}
                data-testid="input-update-strokes-actual"
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={updateForm.status}
                onValueChange={(v) => setUpdateForm((p) => ({ ...p, status: v }))}
              >
                <SelectTrigger data-testid="select-update-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Downtime (minutes)</Label>
              <Input
                type="number"
                value={updateForm.downtimeMinutes}
                onChange={(e) => setUpdateForm((p) => ({ ...p, downtimeMinutes: e.target.value }))}
                data-testid="input-update-downtime"
              />
            </div>
            <div className="space-y-2">
              <Label>Downtime Reason</Label>
              <Input
                value={updateForm.downtimeReason}
                onChange={(e) => setUpdateForm((p) => ({ ...p, downtimeReason: e.target.value }))}
                placeholder="Reason..."
                data-testid="input-update-downtime-reason"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={updateForm.remarks}
                onChange={(e) => setUpdateForm((p) => ({ ...p, remarks: e.target.value }))}
                data-testid="input-update-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpdateDialog(false)} data-testid="button-cancel-update">
              Cancel
            </Button>
            <Button
              onClick={handleUpdateSubmit}
              disabled={updateMutation.isPending}
              data-testid="button-submit-update"
            >
              {updateMutation.isPending ? "Updating..." : "Update Progress"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}