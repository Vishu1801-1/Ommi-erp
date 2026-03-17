import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, RefreshCw, CheckCircle, Droplets, Calendar, Clock } from "lucide-react";
import type { Equipment, LubricationSchedule, LubricationLog } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const frequencyOptions = [
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

const methodOptions = [
  { value: "GREASE_GUN", label: "Grease Gun" },
  { value: "OIL_CAN", label: "Oil Can" },
  { value: "AUTO_LUBRICATOR", label: "Auto Lubricator" },
  { value: "SPRAY", label: "Spray" },
];

const conditionOptions = [
  { value: "NORMAL", label: "Normal" },
  { value: "CONTAMINATED", label: "Contaminated" },
  { value: "EXCESS_WEAR", label: "Excess Wear" },
];

const unitOptions = [
  { value: "ml", label: "ml" },
  { value: "grams", label: "grams" },
  { value: "liters", label: "liters" },
];

const emptySchedule = {
  equipmentId: "",
  lubricationPoint: "",
  lubricantType: "",
  quantity: "",
  quantityUnit: "ml",
  frequency: "DAILY",
  method: "GREASE_GUN",
};

function getFrequencyBadge(freq: string | null) {
  switch (freq) {
    case "DAILY": return <Badge variant="outline" className="border-blue-500 text-blue-600">Daily</Badge>;
    case "WEEKLY": return <Badge variant="outline" className="border-green-500 text-green-600">Weekly</Badge>;
    case "MONTHLY": return <Badge variant="outline" className="border-orange-500 text-orange-600">Monthly</Badge>;
    default: return <Badge variant="outline">{freq}</Badge>;
  }
}

function getConditionBadge(cond: string | null) {
  switch (cond) {
    case "NORMAL": return <Badge className="bg-green-600">Normal</Badge>;
    case "CONTAMINATED": return <Badge variant="destructive">Contaminated</Badge>;
    case "EXCESS_WEAR": return <Badge className="bg-orange-600">Excess Wear</Badge>;
    default: return <Badge variant="outline">{cond || "-"}</Badge>;
  }
}

function isDueToday(schedule: LubricationSchedule, logs: LubricationLog[]): boolean {
  const today = new Date().toISOString().split("T")[0];
  const scheduleLogs = logs.filter(l => l.scheduleId === schedule.id);
  const lastLog = scheduleLogs.sort((a, b) => (b.lubricationDate || "").localeCompare(a.lubricationDate || ""))[0];

  if (!lastLog) return true;

  const lastDate = new Date(lastLog.lubricationDate);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

  switch (schedule.frequency) {
    case "DAILY": return diffDays >= 1;
    case "WEEKLY": return diffDays >= 7;
    case "MONTHLY": return diffDays >= 30;
    default: return false;
  }
}

export default function LubricationPage() {
  const [activeTab, setActiveTab] = useState("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const [isScheduleFormOpen, setIsScheduleFormOpen] = useState(false);
  const [scheduleData, setScheduleData] = useState(emptySchedule);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [isLogFormOpen, setIsLogFormOpen] = useState(false);
  const [logSchedule, setLogSchedule] = useState<LubricationSchedule | null>(null);
  const [logRemarks, setLogRemarks] = useState("");
  const [logCondition, setLogCondition] = useState("NORMAL");
  const { toast } = useToast();

  const { data: equipment } = useQuery<Equipment[]>({ queryKey: ["/api/cmms/equipment"] });
  const { data: schedules, isLoading: schedulesLoading } = useQuery<LubricationSchedule[]>({ queryKey: ["/api/cmms/lubrication-schedules"] });
  const { data: logs, isLoading: logsLoading } = useQuery<LubricationLog[]>({ queryKey: ["/api/cmms/lubrication-logs"] });

  const createScheduleMutation = useMutation({
    mutationFn: async (data: typeof emptySchedule) => {
      const payload = {
        ...data,
        quantity: data.quantity ? data.quantity : null,
        isActive: true,
      };
      return (await apiRequest("POST", "/api/cmms/lubrication-schedules", payload)).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/lubrication-schedules"] });
      setIsScheduleFormOpen(false);
      resetScheduleForm();
      toast({ title: "Schedule created" });
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const updateScheduleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptySchedule }) => {
      const payload = { ...data, quantity: data.quantity ? data.quantity : null };
      return (await apiRequest("PATCH", `/api/cmms/lubrication-schedules/${id}`, payload)).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/lubrication-schedules"] });
      setIsScheduleFormOpen(false);
      resetScheduleForm();
      toast({ title: "Schedule updated" });
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const createLogMutation = useMutation({
    mutationFn: async (data: {
      scheduleId: string;
      equipmentId: string;
      lubricationDate: string;
      lubricantUsed: string;
      quantityUsed: string;
      conditionObserved: string;
      remarks: string;
    }) => {
      return (await apiRequest("POST", "/api/cmms/lubrication-logs", data)).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/lubrication-logs"] });
      setIsLogFormOpen(false);
      setLogSchedule(null);
      setLogRemarks("");
      setLogCondition("NORMAL");
      toast({ title: "Task completed" });
    },
    onError: (err: Error) => toast({ title: "Error", description: err.message, variant: "destructive" }),
  });

  const resetScheduleForm = () => {
    setScheduleData(emptySchedule);
    setEditingScheduleId(null);
  };

  const handleEditSchedule = (s: LubricationSchedule) => {
    setEditingScheduleId(s.id);
    setScheduleData({
      equipmentId: s.equipmentId || "",
      lubricationPoint: s.lubricationPoint || "",
      lubricantType: s.lubricantType || "",
      quantity: s.quantity || "",
      quantityUnit: s.quantityUnit || "ml",
      frequency: s.frequency || "DAILY",
      method: s.method || "GREASE_GUN",
    });
    setIsScheduleFormOpen(true);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingScheduleId) {
      updateScheduleMutation.mutate({ id: editingScheduleId, data: scheduleData });
    } else {
      createScheduleMutation.mutate(scheduleData);
    }
  };

  const handleMarkDone = (schedule: LubricationSchedule) => {
    setLogSchedule(schedule);
    setLogCondition("NORMAL");
    setLogRemarks("");
    setIsLogFormOpen(true);
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSchedule) return;
    createLogMutation.mutate({
      scheduleId: logSchedule.id,
      equipmentId: logSchedule.equipmentId,
      lubricationDate: new Date().toISOString().split("T")[0],
      lubricantUsed: logSchedule.lubricantType || "",
      quantityUsed: logSchedule.quantity || "0",
      conditionObserved: logCondition,
      remarks: logRemarks,
    });
  };

  const getEquipmentName = (id: string | null) => {
    if (!id) return "-";
    return equipment?.find(e => e.id === id)?.equipmentName || "-";
  };

  const activeSchedules = schedules?.filter(s => s.isActive) || [];
  const todaysTasks = activeSchedules.filter(s => isDueToday(s, logs || []));

  const filteredSchedules = activeSchedules.filter(s => {
    const matchesSearch = s.lubricationPoint?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.lubricantType?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEquipment = equipmentFilter === "ALL" || s.equipmentId === equipmentFilter;
    return matchesSearch && matchesEquipment;
  });

  const filteredLogs = (logs || []).filter(l => {
    const matchesEquipment = equipmentFilter === "ALL" || l.equipmentId === equipmentFilter;
    return matchesEquipment;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Lubrication Management</h1>
          <p className="text-muted-foreground">Manage lubrication schedules and daily tasks</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Active Schedules</p>
                <p className="text-2xl font-bold" data-testid="count-schedules">{activeSchedules.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Due Today</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-due-today">{todaysTasks.length}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Logs</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-logs">{logs?.length || 0}</p>
              </div>
              <Droplets className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="today" data-testid="tab-today">Today's Tasks ({todaysTasks.length})</TabsTrigger>
          <TabsTrigger value="schedules" data-testid="tab-schedules">Schedules</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">Log History</TabsTrigger>
        </TabsList>

        <TabsContent value="today">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-lg font-medium">Lubrication tasks due today</p>
                <Button variant="outline" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/cmms/lubrication-schedules"] })} data-testid="button-refresh-today">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {schedulesLoading || logsLoading ? (
                <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
              ) : todaysTasks.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>All lubrication tasks are up to date</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todaysTasks.map(task => (
                    <Card key={task.id} data-testid={`card-task-${task.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">{task.lubricationPoint}</span>
                              {getFrequencyBadge(task.frequency)}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {getEquipmentName(task.equipmentId)} &middot; {task.lubricantType || "N/A"} &middot; {task.quantity || "?"} {task.quantityUnit || ""} &middot; {task.method?.replace(/_/g, " ") || ""}
                            </p>
                          </div>
                          <Button onClick={() => handleMarkDone(task)} data-testid={`button-done-${task.id}`}>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Done
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4 flex-wrap">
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
                  <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                    <SelectTrigger className="w-48" data-testid="select-equipment-filter">
                      <SelectValue placeholder="Equipment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Equipment</SelectItem>
                      {equipment?.map(e => (
                        <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={() => { resetScheduleForm(); setIsScheduleFormOpen(true); }} data-testid="button-create-schedule">
                  <Plus className="w-4 h-4 mr-2" />
                  New Schedule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {schedulesLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : filteredSchedules.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Droplets className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No lubrication schedules found</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Lubrication Point</TableHead>
                        <TableHead>Lubricant Type</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Frequency</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSchedules.map(s => (
                        <TableRow key={s.id} data-testid={`row-schedule-${s.id}`}>
                          <TableCell>{getEquipmentName(s.equipmentId)}</TableCell>
                          <TableCell className="font-medium">{s.lubricationPoint}</TableCell>
                          <TableCell>{s.lubricantType || "-"}</TableCell>
                          <TableCell>{s.quantity || "-"} {s.quantityUnit || ""}</TableCell>
                          <TableCell>{getFrequencyBadge(s.frequency)}</TableCell>
                          <TableCell>{s.method?.replace(/_/g, " ") || "-"}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => handleEditSchedule(s)} data-testid={`button-edit-schedule-${s.id}`}>
                              <Search className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-lg font-medium">Lubrication Log History</p>
                <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                  <SelectTrigger className="w-48" data-testid="select-equipment-filter-history">
                    <SelectValue placeholder="Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Equipment</SelectItem>
                    {equipment?.map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : filteredLogs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Droplets className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No lubrication logs found</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Lubricant Used</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Condition</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map(l => (
                        <TableRow key={l.id} data-testid={`row-log-${l.id}`}>
                          <TableCell className="font-mono">{l.lubricationDate}</TableCell>
                          <TableCell>{getEquipmentName(l.equipmentId)}</TableCell>
                          <TableCell>{l.lubricantUsed || "-"}</TableCell>
                          <TableCell>{l.quantityUsed || "-"}</TableCell>
                          <TableCell>{getConditionBadge(l.conditionObserved)}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{l.remarks || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isScheduleFormOpen} onOpenChange={(open) => { if (!open) resetScheduleForm(); setIsScheduleFormOpen(open); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingScheduleId ? "Edit Lubrication Schedule" : "New Lubrication Schedule"}</DialogTitle>
            <DialogDescription>Set up a lubrication point for equipment</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleScheduleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2 col-span-2">
                <Label>Equipment *</Label>
                <Select value={scheduleData.equipmentId || "_none"} onValueChange={v => setScheduleData({ ...scheduleData, equipmentId: v === "_none" ? "" : v })}>
                  <SelectTrigger data-testid="select-schedule-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Select...</SelectItem>
                    {equipment?.map(e => <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Lubrication Point *</Label>
                <Input
                  value={scheduleData.lubricationPoint}
                  onChange={e => setScheduleData({ ...scheduleData, lubricationPoint: e.target.value })}
                  placeholder="e.g. Main bearing, Guide ways"
                  required
                  data-testid="input-lubrication-point"
                />
              </div>
              <div className="space-y-2">
                <Label>Lubricant Type</Label>
                <Input
                  value={scheduleData.lubricantType}
                  onChange={e => setScheduleData({ ...scheduleData, lubricantType: e.target.value })}
                  placeholder="e.g. EP2 Grease"
                  data-testid="input-lubricant-type"
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency *</Label>
                <Select value={scheduleData.frequency} onValueChange={v => setScheduleData({ ...scheduleData, frequency: v })}>
                  <SelectTrigger data-testid="select-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quantity</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    value={scheduleData.quantity}
                    onChange={e => setScheduleData({ ...scheduleData, quantity: e.target.value })}
                    placeholder="0"
                    data-testid="input-quantity"
                  />
                  <Select value={scheduleData.quantityUnit} onValueChange={v => setScheduleData({ ...scheduleData, quantityUnit: v })}>
                    <SelectTrigger className="w-24" data-testid="select-unit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {unitOptions.map(u => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Method</Label>
                <Select value={scheduleData.method} onValueChange={v => setScheduleData({ ...scheduleData, method: v })}>
                  <SelectTrigger data-testid="select-method">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {methodOptions.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { resetScheduleForm(); setIsScheduleFormOpen(false); }}>Cancel</Button>
              <Button type="submit" disabled={createScheduleMutation.isPending || updateScheduleMutation.isPending} data-testid="button-submit-schedule">
                {(createScheduleMutation.isPending || updateScheduleMutation.isPending) ? "Saving..." : (editingScheduleId ? "Update" : "Create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isLogFormOpen} onOpenChange={(open) => { if (!open) { setLogSchedule(null); } setIsLogFormOpen(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Lubrication Task</DialogTitle>
            <DialogDescription>
              {logSchedule ? `${logSchedule.lubricationPoint} - ${getEquipmentName(logSchedule.equipmentId)}` : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Condition Observed</Label>
                <Select value={logCondition} onValueChange={setLogCondition}>
                  <SelectTrigger data-testid="select-condition">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  value={logRemarks}
                  onChange={e => setLogRemarks(e.target.value)}
                  placeholder="Any observations..."
                  data-testid="input-log-remarks"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setLogSchedule(null); setIsLogFormOpen(false); }}>Cancel</Button>
              <Button type="submit" disabled={createLogMutation.isPending} data-testid="button-submit-log">
                {createLogMutation.isPending ? "Saving..." : "Mark Complete"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
