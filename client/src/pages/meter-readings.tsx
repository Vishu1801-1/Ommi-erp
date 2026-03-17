import { useState, useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  Plus,
  Search,
  Activity,
  TrendingUp,
  Gauge,
  Zap,
  Flame,
  Droplets,
  Wind,
  Thermometer,
  BarChart3,
  Filter,
} from "lucide-react";
import type { Equipment, MeterReading } from "@shared/schema";

const READING_TYPES = [
  { value: "HOUR_METER", label: "Hour Meter", unit: "hrs", icon: Gauge },
  { value: "CYCLE_COUNTER", label: "Cycle Counter", unit: "cycles", icon: Activity },
  { value: "TEMPERATURE", label: "Temperature", unit: "°C", icon: Thermometer },
  { value: "PRESSURE", label: "Pressure", unit: "bar", icon: Gauge },
  { value: "ENERGY_KWH", label: "Energy (kWh)", unit: "kWh", icon: Zap },
  { value: "ENERGY_GAS", label: "Gas Consumption", unit: "m³", icon: Flame },
  { value: "ENERGY_FUEL", label: "Fuel Consumption", unit: "liters", icon: Droplets },
  { value: "COMPRESSED_AIR", label: "Compressed Air", unit: "m³/min", icon: Wind },
  { value: "OTHER", label: "Other", unit: "", icon: Activity },
];

const SHIFTS = [
  { value: "MORNING", label: "Morning (6AM-2PM)" },
  { value: "EVENING", label: "Evening (2PM-10PM)" },
  { value: "NIGHT", label: "Night (10PM-6AM)" },
  { value: "GENERAL", label: "General" },
];

function getCurrentShift(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return "MORNING";
  if (hour >= 14 && hour < 22) return "EVENING";
  return "NIGHT";
}

function getReadingTypeInfo(type: string) {
  return READING_TYPES.find((rt) => rt.value === type);
}

function getUnitForType(type: string): string {
  const info = getReadingTypeInfo(type);
  return info?.unit || "";
}

function getShiftLabel(shift: string | null) {
  const s = SHIFTS.find((sh) => sh.value === shift);
  return s?.label || shift || "—";
}

function getShiftBadge(shift: string | null) {
  switch (shift) {
    case "MORNING":
      return <Badge variant="outline" data-testid={`badge-shift-${shift}`}>Morning</Badge>;
    case "EVENING":
      return <Badge variant="secondary" data-testid={`badge-shift-${shift}`}>Evening</Badge>;
    case "NIGHT":
      return <Badge variant="default" data-testid={`badge-shift-${shift}`}>Night</Badge>;
    case "GENERAL":
      return <Badge variant="outline" data-testid={`badge-shift-${shift}`}>General</Badge>;
    default:
      return <Badge variant="outline">—</Badge>;
  }
}

function formatNumber(val: string | null | undefined): string {
  if (!val) return "—";
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  return num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export default function MeterReadingsPage() {
  const isMobile = useIsMobile();
  const { toast } = useToast();
  const { user } = useAuth();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEquipmentId, setFilterEquipmentId] = useState<string>("all");
  const [filterReadingType, setFilterReadingType] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("entry");

  const [formData, setFormData] = useState({
    equipmentId: "",
    readingType: "",
    readingValue: "",
    remarks: "",
  });

  const { data: equipment = [], isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: readings = [], isLoading: readingsLoading } = useQuery<MeterReading[]>({
    queryKey: ["/api/cmms/meter-readings"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/cmms/meter-readings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/meter-readings"] });
      toast({ title: "Reading recorded successfully" });
      setShowAddDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to record reading", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({ equipmentId: "", readingType: "", readingValue: "", remarks: "" });
  }

  function handleSubmit() {
    if (!formData.equipmentId || !formData.readingType || !formData.readingValue) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    const shift = getCurrentShift();
    const unit = getUnitForType(formData.readingType);

    createMutation.mutate({
      equipmentId: formData.equipmentId,
      readingType: formData.readingType,
      readingValue: formData.readingValue,
      readingDate: today,
      shift,
      unit,
      recordedBy: user?.id || null,
      remarks: formData.remarks || null,
    });
  }

  const filteredReadings = useMemo(() => {
    return readings.filter((r) => {
      if (filterEquipmentId !== "all" && r.equipmentId !== filterEquipmentId) return false;
      if (filterReadingType !== "all" && r.readingType !== filterReadingType) return false;
      if (searchTerm) {
        const eq = equipment.find((e) => e.id === r.equipmentId);
        const eqName = eq?.equipmentName?.toLowerCase() || "";
        const eqCode = eq?.equipmentCode?.toLowerCase() || "";
        const term = searchTerm.toLowerCase();
        if (!eqName.includes(term) && !eqCode.includes(term)) return false;
      }
      return true;
    });
  }, [readings, filterEquipmentId, filterReadingType, searchTerm, equipment]);

  const sortedReadings = useMemo(() => {
    return [...filteredReadings].sort((a, b) => {
      const dateA = new Date(a.readingDate || 0).getTime();
      const dateB = new Date(b.readingDate || 0).getTime();
      return dateB - dateA;
    });
  }, [filteredReadings]);

  const summaryStats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayReadings = readings.filter((r) => r.readingDate === today);
    const uniqueEquipmentToday = new Set(todayReadings.map((r) => r.equipmentId)).size;
    const totalConsumption = todayReadings.reduce((sum, r) => {
      if (r.consumption) return sum + parseFloat(String(r.consumption));
      return sum;
    }, 0);
    return {
      todayCount: todayReadings.length,
      uniqueEquipment: uniqueEquipmentToday,
      totalReadings: readings.length,
      totalConsumption,
    };
  }, [readings]);

  const trendData = useMemo(() => {
    if (filterEquipmentId === "all" && filterReadingType === "all") return [];
    const relevant = readings.filter((r) => {
      if (filterEquipmentId !== "all" && r.equipmentId !== filterEquipmentId) return false;
      if (filterReadingType !== "all" && r.readingType !== filterReadingType) return false;
      return true;
    });
    return relevant
      .sort((a, b) => new Date(a.readingDate || 0).getTime() - new Date(b.readingDate || 0).getTime())
      .slice(-30);
  }, [readings, filterEquipmentId, filterReadingType]);

  const maxReading = useMemo(() => {
    if (trendData.length === 0) return 1;
    return Math.max(...trendData.map((r) => parseFloat(String(r.readingValue)) || 0), 1);
  }, [trendData]);

  function getEquipmentName(id: string) {
    const eq = equipment.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  }

  function getEquipmentCode(id: string) {
    const eq = equipment.find((e) => e.id === id);
    return eq?.equipmentCode || id;
  }

  const previousReading = useMemo(() => {
    if (!formData.equipmentId || !formData.readingType) return null;
    const matching = readings
      .filter((r) => r.equipmentId === formData.equipmentId && r.readingType === formData.readingType)
      .sort((a, b) => new Date(b.readingDate || 0).getTime() - new Date(a.readingDate || 0).getTime());
    return matching[0] || null;
  }, [formData.equipmentId, formData.readingType, readings]);

  const estimatedConsumption = useMemo(() => {
    if (!previousReading || !formData.readingValue) return null;
    const current = parseFloat(formData.readingValue);
    const prev = parseFloat(String(previousReading.readingValue));
    if (isNaN(current) || isNaN(prev)) return null;
    if (current < prev) return null;
    return current - prev;
  }, [previousReading, formData.readingValue]);

  if (equipmentLoading || readingsLoading) {
    return (
      <div className="space-y-4" data-testid="loading-meter-readings">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="page-meter-readings">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Meter Readings & Running Log</h1>
          <p className="text-sm text-muted-foreground">Track equipment hours, energy consumption, and utility readings</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-reading">
          <Plus className="mr-2 h-4 w-4" />
          Record Reading
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-today">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-blue-500/10">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Readings</p>
                <p className="text-2xl font-bold" data-testid="text-today-count">{summaryStats.todayCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-equipment">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <Gauge className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Equipment Logged Today</p>
                <p className="text-2xl font-bold" data-testid="text-equipment-count">{summaryStats.uniqueEquipment}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-total">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-purple-500/10">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Readings</p>
                <p className="text-2xl font-bold" data-testid="text-total-readings">{summaryStats.totalReadings}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-consumption">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-orange-500/10">
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Today's Consumption</p>
                <p className="text-2xl font-bold" data-testid="text-today-consumption">{formatNumber(String(summaryStats.totalConsumption))}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-meter-readings">
          <TabsTrigger value="entry" data-testid="tab-entry">Quick Entry</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="entry" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <h3 className="text-lg font-semibold">Quick Reading Entry</h3>
              <Badge variant="outline" data-testid="badge-current-shift">
                Current Shift: {getShiftLabel(getCurrentShift())}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quick-equipment">Equipment *</Label>
                  <Select
                    value={formData.equipmentId}
                    onValueChange={(val) => setFormData((prev) => ({ ...prev, equipmentId: val }))}
                  >
                    <SelectTrigger id="quick-equipment" data-testid="select-equipment">
                      <SelectValue placeholder="Select equipment" />
                    </SelectTrigger>
                    <SelectContent>
                      {equipment
                        .filter((e) => e.status === "ACTIVE" || e.status === "RUNNING")
                        .map((e) => (
                          <SelectItem key={e.id} value={e.id}>
                            {e.equipmentCode} - {e.equipmentName}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quick-type">Reading Type *</Label>
                  <Select
                    value={formData.readingType}
                    onValueChange={(val) => setFormData((prev) => ({ ...prev, readingType: val }))}
                  >
                    <SelectTrigger id="quick-type" data-testid="select-reading-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {READING_TYPES.map((rt) => (
                        <SelectItem key={rt.value} value={rt.value}>
                          {rt.label} ({rt.unit})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quick-value">
                    Reading Value * {formData.readingType && `(${getUnitForType(formData.readingType)})`}
                  </Label>
                  <Input
                    id="quick-value"
                    type="number"
                    step="0.01"
                    placeholder="Enter value"
                    value={formData.readingValue}
                    onChange={(e) => setFormData((prev) => ({ ...prev, readingValue: e.target.value }))}
                    data-testid="input-reading-value"
                  />
                </div>
              </div>

              {previousReading && (
                <div className="mt-4 p-3 rounded-md bg-muted/50 flex items-center gap-6 flex-wrap">
                  <div>
                    <span className="text-sm text-muted-foreground">Previous Reading:</span>
                    <span className="ml-2 font-medium" data-testid="text-previous-reading">
                      {formatNumber(String(previousReading.readingValue))} {previousReading.unit || ""}
                    </span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({previousReading.readingDate})
                    </span>
                  </div>
                  {estimatedConsumption !== null && (
                    <div>
                      <span className="text-sm text-muted-foreground">Estimated Consumption:</span>
                      <Badge variant="secondary" className="ml-2" data-testid="badge-estimated-consumption">
                        {formatNumber(String(estimatedConsumption))} {getUnitForType(formData.readingType)}
                      </Badge>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 space-y-2">
                <Label htmlFor="quick-remarks">Remarks (optional)</Label>
                <Textarea
                  id="quick-remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData((prev) => ({ ...prev, remarks: e.target.value }))}
                  className="resize-none"
                  rows={2}
                  data-testid="input-remarks"
                />
              </div>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <Button
                  onClick={handleSubmit}
                  disabled={createMutation.isPending || !formData.equipmentId || !formData.readingType || !formData.readingValue}
                  data-testid="button-submit-reading"
                >
                  {createMutation.isPending ? "Saving..." : "Record Reading"}
                </Button>
                <div className="text-sm text-muted-foreground">
                  Date: <span className="font-medium">{new Date().toLocaleDateString("en-IN")}</span>
                  {" | "}Shift: <span className="font-medium">{getShiftLabel(getCurrentShift())}</span>
                  {user && (
                    <>
                      {" | "}Operator: <span className="font-medium">{user.username}</span>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <h3 className="text-lg font-semibold">Recent Readings</h3>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Consumption</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {readings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No readings recorded yet. Use the form above to record your first reading.
                      </TableCell>
                    </TableRow>
                  ) : (
                    [...readings]
                      .sort((a, b) => new Date(b.readingDate || 0).getTime() - new Date(a.readingDate || 0).getTime())
                      .slice(0, 10)
                      .map((reading) => {
                        const typeInfo = getReadingTypeInfo(reading.readingType);
                        return (
                          <TableRow key={reading.id} data-testid={`row-reading-${reading.id}`}>
                            <TableCell className="font-medium" data-testid={`text-equipment-${reading.id}`}>
                              {getEquipmentCode(reading.equipmentId)}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" data-testid={`badge-type-${reading.id}`}>
                                {typeInfo?.label || reading.readingType}
                              </Badge>
                            </TableCell>
                            <TableCell data-testid={`text-value-${reading.id}`}>
                              {formatNumber(String(reading.readingValue))} {reading.unit || ""}
                            </TableCell>
                            <TableCell data-testid={`text-consumption-${reading.id}`}>
                              {reading.consumption ? (
                                <Badge variant="secondary">
                                  {formatNumber(String(reading.consumption))} {reading.unit || ""}
                                </Badge>
                              ) : (
                                "—"
                              )}
                            </TableCell>
                            <TableCell>{getShiftBadge(reading.shift)}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {reading.readingDate ? new Date(reading.readingDate).toLocaleDateString("en-IN") : "—"}
                            </TableCell>
                          </TableRow>
                        );
                      })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by equipment name or code..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    data-testid="input-search"
                  />
                </div>
                <Select value={filterEquipmentId} onValueChange={setFilterEquipmentId}>
                  <SelectTrigger className="w-[200px]" data-testid="filter-equipment">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="All Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Equipment</SelectItem>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.equipmentCode} - {e.equipmentName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterReadingType} onValueChange={setFilterReadingType}>
                  <SelectTrigger className="w-[200px]" data-testid="filter-reading-type">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {READING_TYPES.map((rt) => (
                      <SelectItem key={rt.value} value={rt.value}>
                        {rt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reading</TableHead>
                    <TableHead>Consumption</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Shift</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedReadings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No readings found matching filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedReadings.map((reading) => {
                      const typeInfo = getReadingTypeInfo(reading.readingType);
                      return (
                        <TableRow key={reading.id} data-testid={`row-history-${reading.id}`}>
                          <TableCell className="text-muted-foreground">
                            {reading.readingDate ? new Date(reading.readingDate).toLocaleDateString("en-IN") : "—"}
                          </TableCell>
                          <TableCell className="font-medium" data-testid={`text-hist-equipment-${reading.id}`}>
                            {getEquipmentName(reading.equipmentId)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{typeInfo?.label || reading.readingType}</Badge>
                          </TableCell>
                          <TableCell className="font-mono" data-testid={`text-hist-value-${reading.id}`}>
                            {formatNumber(String(reading.readingValue))}
                          </TableCell>
                          <TableCell data-testid={`text-hist-consumption-${reading.id}`}>
                            {reading.consumption ? (
                              <Badge variant="secondary">
                                {formatNumber(String(reading.consumption))}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{reading.unit || "—"}</TableCell>
                          <TableCell>{getShiftBadge(reading.shift)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground max-w-[150px] truncate">
                            {reading.remarks || "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-4 flex-wrap">
                <h3 className="text-lg font-semibold">Trend Chart</h3>
                <Select value={filterEquipmentId} onValueChange={setFilterEquipmentId}>
                  <SelectTrigger className="w-[200px]" data-testid="trend-filter-equipment">
                    <SelectValue placeholder="Select Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Equipment</SelectItem>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.equipmentCode} - {e.equipmentName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterReadingType} onValueChange={setFilterReadingType}>
                  <SelectTrigger className="w-[200px]" data-testid="trend-filter-type">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {READING_TYPES.map((rt) => (
                      <SelectItem key={rt.value} value={rt.value}>
                        {rt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {filterEquipmentId === "all" && filterReadingType === "all" ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground" data-testid="text-trend-prompt">
                  <BarChart3 className="h-12 w-12 mb-4 opacity-30" />
                  <p className="text-lg font-medium">Select an equipment and/or reading type to view trends</p>
                  <p className="text-sm">Use the filters above to narrow down the data</p>
                </div>
              ) : trendData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Activity className="h-12 w-12 mb-4 opacity-30" />
                  <p>No data available for the selected filters</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-[300px] flex items-end gap-1 px-2" data-testid="chart-trend">
                    {trendData.map((reading, idx) => {
                      const val = parseFloat(String(reading.readingValue)) || 0;
                      const height = Math.max((val / maxReading) * 100, 2);
                      return (
                        <div key={reading.id} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                          <span className="text-xs text-muted-foreground truncate w-full text-center">
                            {formatNumber(String(reading.readingValue))}
                          </span>
                          <div
                            className="w-full bg-primary/80 rounded-t-sm transition-all"
                            style={{ height: `${height}%` }}
                            title={`${reading.readingDate}: ${reading.readingValue} ${reading.unit || ""}`}
                            data-testid={`bar-trend-${idx}`}
                          />
                          <span className="text-[10px] text-muted-foreground truncate w-full text-center">
                            {reading.readingDate ? new Date(reading.readingDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : ""}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Reading</TableHead>
                        <TableHead>Consumption</TableHead>
                        <TableHead>Shift</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...trendData].reverse().map((reading) => (
                        <TableRow key={reading.id}>
                          <TableCell>
                            {reading.readingDate ? new Date(reading.readingDate).toLocaleDateString("en-IN") : "—"}
                          </TableCell>
                          <TableCell className="font-mono">
                            {formatNumber(String(reading.readingValue))} {reading.unit || ""}
                          </TableCell>
                          <TableCell>
                            {reading.consumption ? (
                              <Badge variant="secondary">
                                {formatNumber(String(reading.consumption))} {reading.unit || ""}
                              </Badge>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell>{getShiftBadge(reading.shift)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Record Meter Reading</DialogTitle>
            <DialogDescription>Enter the current meter reading for equipment. Consumption is auto-calculated.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Equipment *</Label>
              <Select
                value={formData.equipmentId}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, equipmentId: val }))}
              >
                <SelectTrigger data-testid="dialog-select-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipment
                    .filter((e) => e.status === "ACTIVE" || e.status === "RUNNING")
                    .map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.equipmentCode} - {e.equipmentName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Reading Type *</Label>
              <Select
                value={formData.readingType}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, readingType: val }))}
              >
                <SelectTrigger data-testid="dialog-select-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {READING_TYPES.map((rt) => (
                    <SelectItem key={rt.value} value={rt.value}>
                      {rt.label} ({rt.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Reading Value * {formData.readingType && `(${getUnitForType(formData.readingType)})`}</Label>
              <Input
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="Enter current meter value"
                value={formData.readingValue}
                onChange={(e) => setFormData((prev) => ({ ...prev, readingValue: e.target.value }))}
                data-testid="dialog-input-value"
                className={isMobile ? "text-xl h-14 text-center" : ""}
              />
            </div>

            {previousReading && (
              <div className="p-3 rounded-md bg-muted/50 space-y-1">
                <p className="text-sm">
                  <span className="text-muted-foreground">Previous:</span>{" "}
                  <span className="font-medium">{formatNumber(String(previousReading.readingValue))} {previousReading.unit}</span>
                  <span className="text-xs text-muted-foreground ml-2">({previousReading.readingDate})</span>
                </p>
                {estimatedConsumption !== null && (
                  <p className="text-sm">
                    <span className="text-muted-foreground">Consumption:</span>{" "}
                    <Badge variant="secondary" data-testid="dialog-badge-consumption">
                      {formatNumber(String(estimatedConsumption))} {getUnitForType(formData.readingType)}
                    </Badge>
                  </p>
                )}
              </div>
            )}

            <div className="p-3 rounded-md bg-muted/50 text-sm text-muted-foreground space-y-1">
              <p>Date: {new Date().toLocaleDateString("en-IN")} (auto)</p>
              <p>Shift: {getShiftLabel(getCurrentShift())} (auto)</p>
              <p>Unit: {formData.readingType ? getUnitForType(formData.readingType) : "—"} (auto)</p>
              {user && <p>Recorded by: {user.username} (auto)</p>}
            </div>

            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={formData.remarks}
                onChange={(e) => setFormData((prev) => ({ ...prev, remarks: e.target.value }))}
                className="resize-none"
                rows={2}
                data-testid="dialog-input-remarks"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || !formData.equipmentId || !formData.readingType || !formData.readingValue}
              data-testid="button-dialog-submit"
            >
              {createMutation.isPending ? "Saving..." : "Record Reading"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setShowAddDialog(true)}
            data-testid="mobile-fab-add-reading"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
