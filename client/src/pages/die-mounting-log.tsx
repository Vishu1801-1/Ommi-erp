import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Plus,
  Search,
  RefreshCw,
  Hammer,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Cpu,
} from "lucide-react";
import type { DieMountingLog, Equipment, Die, Employee } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const dismountReasons = [
  { value: "JOB_COMPLETE", label: "Job Complete" },
  { value: "DIE_DAMAGE", label: "Die Damage" },
  { value: "CHANGEOVER", label: "Changeover" },
  { value: "MAINTENANCE", label: "Maintenance" },
];

const dieConditions = [
  { value: "GOOD", label: "Good" },
  { value: "WORN", label: "Worn" },
  { value: "DAMAGED", label: "Damaged" },
  { value: "SCRAP", label: "Scrap" },
];

const hammerPressTypes = ["HAMMER", "PRESS"];

function getConditionBadge(condition: string | null) {
  switch (condition) {
    case "GOOD":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`condition-${condition}`}>Good</Badge>;
    case "WORN":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`condition-${condition}`}>Worn</Badge>;
    case "DAMAGED":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`condition-${condition}`}>Damaged</Badge>;
    case "SCRAP":
      return <Badge variant="destructive" data-testid={`condition-${condition}`}>Scrap</Badge>;
    default:
      return <Badge variant="outline" data-testid={`condition-${condition}`}>{condition || "-"}</Badge>;
  }
}

function getReasonLabel(reason: string | null) {
  return dismountReasons.find(r => r.value === reason)?.label || reason || "-";
}

export default function DieMountingLogPage() {
  const [activeTab, setActiveTab] = useState("active");
  const [searchTerm, setSearchTerm] = useState("");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const [isMountOpen, setIsMountOpen] = useState(false);
  const [isDismountOpen, setIsDismountOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<DieMountingLog | null>(null);
  const [mountData, setMountData] = useState({
    equipmentId: "",
    dieId: "",
    mountedDateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    setupPerson: "",
    remarks: "",
  });
  const [dismountData, setDismountData] = useState({
    dismountedDateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    piecesProduced: "",
    dismountReason: "JOB_COMPLETE",
    dieConditionAtDismount: "GOOD",
    remarks: "",
  });
  const { toast } = useToast();

  const { data: logs, isLoading, refetch } = useQuery<DieMountingLog[]>({
    queryKey: ["/api/cmms/die-mounting-logs"],
  });

  const { data: allEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const hammerPressEquipment = allEquipment?.filter(
    e => hammerPressTypes.includes(e.equipmentType) && e.isActive
  ) || [];

  const mountMutation = useMutation({
    mutationFn: async (data: typeof mountData) => {
      const payload = {
        equipmentId: data.equipmentId,
        dieId: data.dieId || null,
        mountedDateTime: new Date(data.mountedDateTime).toISOString(),
        setupPerson: data.setupPerson || null,
        remarks: data.remarks || null,
      };
      const res = await apiRequest("POST", "/api/cmms/die-mounting-logs", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/die-mounting-logs"] });
      setIsMountOpen(false);
      resetMountForm();
      toast({ title: "Die mounted", description: "Die mounting has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to mount die", variant: "destructive" });
    },
  });

  const dismountMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof dismountData }) => {
      const mountedLog = logs?.find(l => l.id === id);
      const mountedTime = mountedLog ? new Date(mountedLog.mountedDateTime).getTime() : 0;
      const dismountedTime = new Date(data.dismountedDateTime).getTime();
      const setupMinutes = mountedTime ? Math.round((dismountedTime - mountedTime) / 60000) : undefined;
      
      const payload = {
        dismountedDateTime: new Date(data.dismountedDateTime).toISOString(),
        piecesProduced: data.piecesProduced ? parseInt(data.piecesProduced) : null,
        dismountReason: data.dismountReason,
        dieConditionAtDismount: data.dieConditionAtDismount,
        setupTimeMinutes: setupMinutes && setupMinutes > 0 ? setupMinutes : null,
        remarks: data.remarks || null,
      };
      const res = await apiRequest("PATCH", `/api/cmms/die-mounting-logs/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/die-mounting-logs"] });
      setIsDismountOpen(false);
      setSelectedLog(null);
      toast({ title: "Die dismounted", description: "Die dismounting has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to dismount die", variant: "destructive" });
    },
  });

  const resetMountForm = () => {
    setMountData({
      equipmentId: "",
      dieId: "",
      mountedDateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      setupPerson: "",
      remarks: "",
    });
  };

  const openMountDialog = () => {
    resetMountForm();
    setIsMountOpen(true);
  };

  const openDismountDialog = (log: DieMountingLog) => {
    setSelectedLog(log);
    setDismountData({
      dismountedDateTime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      piecesProduced: "",
      dismountReason: "JOB_COMPLETE",
      dieConditionAtDismount: "GOOD",
      remarks: "",
    });
    setIsDismountOpen(true);
  };

  const handleMount = (e: React.FormEvent) => {
    e.preventDefault();
    mountMutation.mutate(mountData);
  };

  const handleDismount = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedLog) {
      dismountMutation.mutate({ id: selectedLog.id, data: dismountData });
    }
  };

  const getEquipmentName = (id: string | null) => {
    if (!id) return "-";
    const eq = allEquipment?.find(e => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : "-";
  };

  const getDieName = (id: string | null) => {
    if (!id) return "-";
    const d = dies?.find(die => die.id === id);
    return d ? `${d.dieCode} - ${d.dieName}` : "-";
  };

  const getEmployeeName = (id: string | null) => {
    if (!id) return "-";
    const emp = employees?.find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : "-";
  };

  const activeMountings = logs?.filter(l => !l.dismountedDateTime) || [];
  const completedMountings = logs?.filter(l => !!l.dismountedDateTime) || [];

  const filteredActive = activeMountings.filter(log => {
    const eq = allEquipment?.find(e => e.id === log.equipmentId);
    const die = dies?.find(d => d.id === log.dieId);
    const matchesSearch =
      eq?.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq?.equipmentCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die?.dieCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die?.dieName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEquipment = equipmentFilter === "ALL" || log.equipmentId === equipmentFilter;
    return (!searchTerm || matchesSearch) && matchesEquipment;
  });

  const filteredHistory = completedMountings.filter(log => {
    const eq = allEquipment?.find(e => e.id === log.equipmentId);
    const die = dies?.find(d => d.id === log.dieId);
    const matchesSearch =
      eq?.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq?.equipmentCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die?.dieCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die?.dieName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEquipment = equipmentFilter === "ALL" || log.equipmentId === equipmentFilter;
    return (!searchTerm || matchesSearch) && matchesEquipment;
  });

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "-";
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Die Mounting Log</h1>
          <p className="text-muted-foreground">Track die mounting and dismounting on hammers & presses</p>
        </div>
        <Button onClick={openMountDialog} data-testid="button-mount-die">
          <Plus className="w-4 h-4 mr-2" />
          Mount Die
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Active Mountings</p>
                <p className="text-2xl font-bold" data-testid="count-active">{activeMountings.length}</p>
              </div>
              <Hammer className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Hammer/Press Equipment</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-equipment">{hammerPressEquipment.length}</p>
              </div>
              <Cpu className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-total">{logs?.length || 0}</p>
              </div>
              <Clock className="w-8 h-8 text-green-500" />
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
                  placeholder="Search by equipment or die..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                <SelectTrigger className="w-48" data-testid="select-equipment-filter">
                  <SelectValue placeholder="All Equipment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Equipment</SelectItem>
                  {hammerPressEquipment.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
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
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList data-testid="tabs-mounting">
              <TabsTrigger value="active" data-testid="tab-active">
                Active Mountings ({filteredActive.length})
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">
                History ({filteredHistory.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : filteredActive.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Hammer className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No active die mountings</p>
                  <p className="text-sm">Mount a die to see it here</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredActive.map((log) => (
                    <Card key={log.id} data-testid={`card-active-${log.id}`}>
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium truncate" data-testid={`text-equipment-${log.id}`}>
                              {getEquipmentName(log.equipmentId)}
                            </p>
                            <p className="text-sm text-muted-foreground truncate" data-testid={`text-die-${log.id}`}>
                              {getDieName(log.dieId)}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 flex-shrink-0">
                            Mounted
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-muted-foreground">Mounted At</p>
                            <p>{log.mountedDateTime ? format(new Date(log.mountedDateTime), "dd MMM HH:mm") : "-"}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Setup By</p>
                            <p>{getEmployeeName(log.setupPerson)}</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => openDismountDialog(log)}
                          data-testid={`button-dismount-${log.id}`}
                        >
                          <ArrowUpFromLine className="w-4 h-4 mr-2" />
                          Dismount Die
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-4">
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No mounting history found</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Die</TableHead>
                        <TableHead>Mounted</TableHead>
                        <TableHead>Dismounted</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Pieces</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Condition</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredHistory.map((log) => (
                        <TableRow key={log.id} data-testid={`row-history-${log.id}`}>
                          <TableCell className="font-medium">{getEquipmentName(log.equipmentId)}</TableCell>
                          <TableCell>{getDieName(log.dieId)}</TableCell>
                          <TableCell>
                            {log.mountedDateTime ? format(new Date(log.mountedDateTime), "dd MMM HH:mm") : "-"}
                          </TableCell>
                          <TableCell>
                            {log.dismountedDateTime ? format(new Date(log.dismountedDateTime), "dd MMM HH:mm") : "-"}
                          </TableCell>
                          <TableCell>{formatDuration(log.setupTimeMinutes)}</TableCell>
                          <TableCell data-testid={`text-pieces-${log.id}`}>{log.piecesProduced ?? "-"}</TableCell>
                          <TableCell>{getReasonLabel(log.dismountReason)}</TableCell>
                          <TableCell>{getConditionBadge(log.dieConditionAtDismount)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isMountOpen} onOpenChange={setIsMountOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Mount Die</DialogTitle>
            <DialogDescription>
              Record a die mounting on a hammer or press
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMount}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Equipment (Hammer/Press) *</Label>
                <Select
                  value={mountData.equipmentId}
                  onValueChange={(v) => setMountData({ ...mountData, equipmentId: v })}
                >
                  <SelectTrigger data-testid="select-mount-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {hammerPressEquipment.map(e => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.equipmentCode} - {e.equipmentName} ({e.equipmentType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Die *</Label>
                <Select
                  value={mountData.dieId}
                  onValueChange={(v) => setMountData({ ...mountData, dieId: v })}
                >
                  <SelectTrigger data-testid="select-mount-die">
                    <SelectValue placeholder="Select die from tooling master" />
                  </SelectTrigger>
                  <SelectContent>
                    {dies?.map(d => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.dieCode} - {d.dieName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mounted Date/Time</Label>
                <Input
                  type="datetime-local"
                  value={mountData.mountedDateTime}
                  onChange={(e) => setMountData({ ...mountData, mountedDateTime: e.target.value })}
                  data-testid="input-mount-datetime"
                />
              </div>
              <div className="space-y-2">
                <Label>Setup Person</Label>
                <Select
                  value={mountData.setupPerson}
                  onValueChange={(v) => setMountData({ ...mountData, setupPerson: v })}
                >
                  <SelectTrigger data-testid="select-setup-person">
                    <SelectValue placeholder="Select setup person" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees?.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  value={mountData.remarks}
                  onChange={(e) => setMountData({ ...mountData, remarks: e.target.value })}
                  className="resize-none"
                  data-testid="input-mount-remarks"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsMountOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!mountData.equipmentId || !mountData.dieId || mountMutation.isPending}
                data-testid="button-submit-mount"
              >
                <ArrowDownToLine className="w-4 h-4 mr-2" />
                {mountMutation.isPending ? "Mounting..." : "Mount Die"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDismountOpen} onOpenChange={setIsDismountOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Dismount Die</DialogTitle>
            <DialogDescription>
              {selectedLog && (
                <span>
                  Dismounting from {getEquipmentName(selectedLog.equipmentId)} - {getDieName(selectedLog.dieId)}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDismount}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Dismount Date/Time</Label>
                <Input
                  type="datetime-local"
                  value={dismountData.dismountedDateTime}
                  onChange={(e) => setDismountData({ ...dismountData, dismountedDateTime: e.target.value })}
                  data-testid="input-dismount-datetime"
                />
              </div>
              <div className="space-y-2">
                <Label>Pieces Produced</Label>
                <Input
                  type="number"
                  min="0"
                  value={dismountData.piecesProduced}
                  onChange={(e) => setDismountData({ ...dismountData, piecesProduced: e.target.value })}
                  placeholder="Enter number of pieces produced"
                  data-testid="input-pieces-produced"
                />
              </div>
              <div className="space-y-2">
                <Label>Dismount Reason *</Label>
                <Select
                  value={dismountData.dismountReason}
                  onValueChange={(v) => setDismountData({ ...dismountData, dismountReason: v })}
                >
                  <SelectTrigger data-testid="select-dismount-reason">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dismountReasons.map(r => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Die Condition *</Label>
                <Select
                  value={dismountData.dieConditionAtDismount}
                  onValueChange={(v) => setDismountData({ ...dismountData, dieConditionAtDismount: v })}
                >
                  <SelectTrigger data-testid="select-die-condition">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dieConditions.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  value={dismountData.remarks}
                  onChange={(e) => setDismountData({ ...dismountData, remarks: e.target.value })}
                  className="resize-none"
                  data-testid="input-dismount-remarks"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDismountOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={dismountMutation.isPending}
                data-testid="button-submit-dismount"
              >
                <ArrowUpFromLine className="w-4 h-4 mr-2" />
                {dismountMutation.isPending ? "Dismounting..." : "Dismount Die"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
