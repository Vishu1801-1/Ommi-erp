import { useState, useMemo } from "react";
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
  Thermometer,
  Droplets,
  Volume2,
  Radio,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import type { Equipment, ConditionMonitoringReading, PredictiveMaintenanceRule } from "@shared/schema";

const MONITORING_TYPES = [
  { value: "VIBRATION", label: "Vibration", unit: "mm/s", icon: Activity },
  { value: "TEMPERATURE", label: "Temperature", unit: "°C", icon: Thermometer },
  { value: "OIL_ANALYSIS", label: "Oil Analysis", unit: "ppm", icon: Droplets },
  { value: "NOISE", label: "Noise Level", unit: "dB", icon: Volume2 },
  { value: "ULTRASONIC", label: "Ultrasonic", unit: "dB", icon: Radio },
];

function getMonitoringTypeInfo(type: string) {
  return MONITORING_TYPES.find((mt) => mt.value === type);
}

function getUnitForType(type: string): string {
  return getMonitoringTypeInfo(type)?.unit || "";
}

function getAlertBadge(level: string | null) {
  switch (level) {
    case "NORMAL":
      return <Badge variant="default" data-testid="badge-alert-normal"><CheckCircle2 className="w-3 h-3 mr-1" />Normal</Badge>;
    case "WARNING":
      return <Badge variant="outline" className="border-amber-500 text-amber-600" data-testid="badge-alert-warning"><AlertTriangle className="w-3 h-3 mr-1" />Warning</Badge>;
    case "CRITICAL":
      return <Badge variant="destructive" data-testid="badge-alert-critical"><XCircle className="w-3 h-3 mr-1" />Critical</Badge>;
    default:
      return <Badge variant="secondary">—</Badge>;
  }
}

function formatNumber(val: string | null | undefined): string {
  if (!val) return "—";
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  return num.toLocaleString("en-IN", { maximumFractionDigits: 4 });
}

export default function ConditionMonitoringPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEquipmentId, setFilterEquipmentId] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("entry");

  const [formData, setFormData] = useState({
    equipmentId: "",
    monitoringType: "",
    measurementPoint: "",
    readingValue: "",
    analysisReportUrl: "",
    remarks: "",
  });

  const { data: equipment = [], isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: readings = [], isLoading: readingsLoading } = useQuery<ConditionMonitoringReading[]>({
    queryKey: ["/api/cmms/condition-monitoring"],
  });

  const { data: rules = [] } = useQuery<PredictiveMaintenanceRule[]>({
    queryKey: ["/api/cmms/predictive-rules"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/cmms/condition-monitoring", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/condition-monitoring"] });
      toast({ title: "Reading recorded successfully" });
      setShowAddDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to record reading", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({ equipmentId: "", monitoringType: "", measurementPoint: "", readingValue: "", analysisReportUrl: "", remarks: "" });
  }

  function calculateAlertLevel(equipmentId: string, monitoringType: string, value: number): string {
    const matchingRules = rules.filter((r) => {
      if (!r.isActive) return false;
      if (r.monitoringParameter !== monitoringType) return false;
      if (r.equipmentId && r.equipmentId !== equipmentId) return false;
      const eq = equipment.find((e) => e.id === equipmentId);
      if (r.equipmentType && eq && eq.equipmentType !== r.equipmentType) return false;
      return true;
    });

    for (const rule of matchingRules) {
      const threshold = parseFloat(String(rule.thresholdValue));
      const secondary = rule.secondaryValue ? parseFloat(String(rule.secondaryValue)) : null;

      if (rule.conditionOperator === "GREATER_THAN" && value > threshold) {
        return "CRITICAL";
      }
      if (rule.conditionOperator === "LESS_THAN" && value < threshold) {
        return "CRITICAL";
      }
      if (rule.conditionOperator === "BETWEEN" && secondary !== null) {
        if (value >= threshold && value <= secondary) {
          return "WARNING";
        }
      }
    }

    return "NORMAL";
  }

  function handleSubmit() {
    if (!formData.equipmentId || !formData.monitoringType || !formData.readingValue) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    const unit = getUnitForType(formData.monitoringType);
    const value = parseFloat(formData.readingValue);
    const alertLevel = calculateAlertLevel(formData.equipmentId, formData.monitoringType, value);

    createMutation.mutate({
      equipmentId: formData.equipmentId,
      monitoringDate: today,
      monitoringType: formData.monitoringType,
      measurementPoint: formData.measurementPoint || null,
      readingValue: formData.readingValue,
      unit,
      alertLevel,
      recordedBy: user?.id || null,
      analysisReportUrl: formData.analysisReportUrl || null,
      remarks: formData.remarks || null,
    });
  }

  const filteredReadings = useMemo(() => {
    return readings.filter((r) => {
      if (filterEquipmentId !== "all" && r.equipmentId !== filterEquipmentId) return false;
      if (filterType !== "all" && r.monitoringType !== filterType) return false;
      if (searchTerm) {
        const eq = equipment.find((e) => e.id === r.equipmentId);
        const eqName = eq?.equipmentName?.toLowerCase() || "";
        const eqCode = eq?.equipmentCode?.toLowerCase() || "";
        const term = searchTerm.toLowerCase();
        if (!eqName.includes(term) && !eqCode.includes(term) && !(r.measurementPoint || "").toLowerCase().includes(term)) return false;
      }
      return true;
    });
  }, [readings, filterEquipmentId, filterType, searchTerm, equipment]);

  const sortedReadings = useMemo(() => {
    return [...filteredReadings].sort((a, b) => {
      const dateA = new Date(a.monitoringDate || 0).getTime();
      const dateB = new Date(b.monitoringDate || 0).getTime();
      return dateB - dateA;
    });
  }, [filteredReadings]);

  const summaryStats = useMemo(() => {
    const total = readings.length;
    const warnings = readings.filter((r) => r.alertLevel === "WARNING").length;
    const criticals = readings.filter((r) => r.alertLevel === "CRITICAL").length;
    const normals = readings.filter((r) => r.alertLevel === "NORMAL").length;
    return { total, warnings, criticals, normals };
  }, [readings]);

  const trendData = useMemo(() => {
    if (filterEquipmentId === "all" && filterType === "all") return [];
    const relevant = readings.filter((r) => {
      if (filterEquipmentId !== "all" && r.equipmentId !== filterEquipmentId) return false;
      if (filterType !== "all" && r.monitoringType !== filterType) return false;
      return true;
    });
    return relevant
      .sort((a, b) => new Date(a.monitoringDate || 0).getTime() - new Date(b.monitoringDate || 0).getTime())
      .slice(-30);
  }, [readings, filterEquipmentId, filterType]);

  const maxReading = useMemo(() => {
    if (trendData.length === 0) return 1;
    return Math.max(...trendData.map((r) => parseFloat(String(r.readingValue)) || 0), 1);
  }, [trendData]);

  function getEquipmentName(id: string) {
    const eq = equipment.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  }

  const autoAlertLevel = useMemo(() => {
    if (!formData.equipmentId || !formData.monitoringType || !formData.readingValue) return null;
    const value = parseFloat(formData.readingValue);
    if (isNaN(value)) return null;
    return calculateAlertLevel(formData.equipmentId, formData.monitoringType, value);
  }, [formData.equipmentId, formData.monitoringType, formData.readingValue, rules, equipment]);

  if (equipmentLoading || readingsLoading) {
    return (
      <div className="space-y-4" data-testid="loading-condition-monitoring">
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
    <div className="space-y-4" data-testid="page-condition-monitoring">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Condition Monitoring</h1>
          <p className="text-sm text-muted-foreground">Track vibration, temperature, oil analysis, noise, and ultrasonic readings</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-reading">
          <Plus className="mr-2 h-4 w-4" />
          Record Reading
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-total">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-blue-500/10">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Readings</p>
                <p className="text-2xl font-bold" data-testid="text-total-count">{summaryStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-normal">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Normal</p>
                <p className="text-2xl font-bold" data-testid="text-normal-count">{summaryStats.normals}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-warning">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-amber-500/10">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Warnings</p>
                <p className="text-2xl font-bold" data-testid="text-warning-count">{summaryStats.warnings}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-critical">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-red-500/10">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-2xl font-bold" data-testid="text-critical-count">{summaryStats.criticals}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-condition-monitoring">
          <TabsTrigger value="entry" data-testid="tab-entry">Quick Entry</TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="entry">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <h2 className="text-lg font-semibold">Quick Entry</h2>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Equipment *</Label>
                  <Select value={formData.equipmentId} onValueChange={(v) => setFormData({ ...formData, equipmentId: v })}>
                    <SelectTrigger data-testid="select-equipment">
                      <SelectValue placeholder="Select equipment" />
                    </SelectTrigger>
                    <SelectContent>
                      {equipment.filter((e) => e.status === "OPERATIONAL" || e.status === "IDLE").map((e) => (
                        <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Monitoring Type *</Label>
                  <Select value={formData.monitoringType} onValueChange={(v) => setFormData({ ...formData, monitoringType: v })}>
                    <SelectTrigger data-testid="select-monitoring-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {MONITORING_TYPES.map((mt) => (
                        <SelectItem key={mt.value} value={mt.value}>{mt.label} ({mt.unit})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Measurement Point</Label>
                  <Input
                    value={formData.measurementPoint}
                    onChange={(e) => setFormData({ ...formData, measurementPoint: e.target.value })}
                    placeholder="e.g., Bearing DE, Motor NDE"
                    data-testid="input-measurement-point"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Reading Value * {formData.monitoringType && `(${getUnitForType(formData.monitoringType)})`}</Label>
                  <Input
                    type="number"
                    step="any"
                    value={formData.readingValue}
                    onChange={(e) => setFormData({ ...formData, readingValue: e.target.value })}
                    placeholder="Enter value"
                    data-testid="input-reading-value"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Analysis Report URL</Label>
                  <Input
                    value={formData.analysisReportUrl}
                    onChange={(e) => setFormData({ ...formData, analysisReportUrl: e.target.value })}
                    placeholder="Link to analysis report"
                    data-testid="input-report-url"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Input
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    placeholder="Optional notes"
                    data-testid="input-remarks"
                  />
                </div>
              </div>

              {autoAlertLevel && (
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Auto-calculated alert level:</span>
                  {getAlertBadge(autoAlertLevel)}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-submit-reading">
                  {createMutation.isPending ? "Saving..." : "Record Reading"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
              <h2 className="text-lg font-semibold">Reading History</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="pl-9 w-48"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    data-testid="input-search"
                  />
                </div>
                <Select value={filterEquipmentId} onValueChange={setFilterEquipmentId}>
                  <SelectTrigger className="w-48" data-testid="filter-equipment">
                    <Filter className="h-4 w-4 mr-1" />
                    <SelectValue placeholder="Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Equipment</SelectItem>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-44" data-testid="filter-type">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {MONITORING_TYPES.map((mt) => (
                      <SelectItem key={mt.value} value={mt.value}>{mt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {sortedReadings.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground" data-testid="text-no-readings">
                  <Activity className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No condition monitoring readings found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Point</TableHead>
                        <TableHead className="text-right">Value</TableHead>
                        <TableHead>Alert</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedReadings.map((r) => {
                        const typeInfo = getMonitoringTypeInfo(r.monitoringType);
                        const TypeIcon = typeInfo?.icon || Activity;
                        return (
                          <TableRow key={r.id} data-testid={`row-reading-${r.id}`}>
                            <TableCell className="text-sm">{r.monitoringDate || "—"}</TableCell>
                            <TableCell className="text-sm font-medium">{getEquipmentName(r.equipmentId)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                <TypeIcon className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="text-sm">{typeInfo?.label || r.monitoringType}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{r.measurementPoint || "—"}</TableCell>
                            <TableCell className="text-right font-mono text-sm">
                              {formatNumber(String(r.readingValue))} {r.unit || ""}
                            </TableCell>
                            <TableCell>{getAlertBadge(r.alertLevel)}</TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-32 truncate">{r.remarks || "—"}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
              <h2 className="text-lg font-semibold">Trend Analysis</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Select value={filterEquipmentId} onValueChange={setFilterEquipmentId}>
                  <SelectTrigger className="w-48" data-testid="trend-filter-equipment">
                    <SelectValue placeholder="Select Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Equipment</SelectItem>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-44" data-testid="trend-filter-type">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {MONITORING_TYPES.map((mt) => (
                      <SelectItem key={mt.value} value={mt.value}>{mt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {trendData.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground" data-testid="text-no-trend">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Select an equipment and monitoring type to view trends</p>
                </div>
              ) : (
                <div data-testid="chart-trend">
                  <div className="flex items-end gap-1 h-48 border-b border-l relative">
                    {trendData.map((r, idx) => {
                      const value = parseFloat(String(r.readingValue)) || 0;
                      const heightPct = (value / maxReading) * 100;
                      const barColor = r.alertLevel === "CRITICAL" ? "bg-red-500" : r.alertLevel === "WARNING" ? "bg-amber-500" : "bg-blue-500";
                      return (
                        <div
                          key={r.id}
                          className="flex-1 flex flex-col items-center justify-end"
                          title={`${r.monitoringDate}: ${formatNumber(String(r.readingValue))} ${r.unit || ""}`}
                        >
                          <div
                            className={`w-full max-w-6 rounded-t-sm ${barColor} min-h-[2px]`}
                            style={{ height: `${Math.max(heightPct, 1)}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span>{trendData[0]?.monitoringDate}</span>
                    <span>{trendData[trendData.length - 1]?.monitoringDate}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs">
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-blue-500" /> Normal</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-amber-500" /> Warning</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-red-500" /> Critical</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Condition Monitoring Reading</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Equipment *</Label>
              <Select value={formData.equipmentId} onValueChange={(v) => setFormData({ ...formData, equipmentId: v })}>
                <SelectTrigger data-testid="dialog-select-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipment.filter((e) => e.status === "OPERATIONAL" || e.status === "IDLE").map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Monitoring Type *</Label>
              <Select value={formData.monitoringType} onValueChange={(v) => setFormData({ ...formData, monitoringType: v })}>
                <SelectTrigger data-testid="dialog-select-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {MONITORING_TYPES.map((mt) => (
                    <SelectItem key={mt.value} value={mt.value}>{mt.label} ({mt.unit})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Measurement Point</Label>
              <Input
                value={formData.measurementPoint}
                onChange={(e) => setFormData({ ...formData, measurementPoint: e.target.value })}
                placeholder="e.g., Bearing DE, Motor NDE"
                data-testid="dialog-input-point"
              />
            </div>
            <div className="space-y-2">
              <Label>Reading Value * {formData.monitoringType && `(${getUnitForType(formData.monitoringType)})`}</Label>
              <Input
                type="number"
                step="any"
                value={formData.readingValue}
                onChange={(e) => setFormData({ ...formData, readingValue: e.target.value })}
                placeholder="Enter value"
                data-testid="dialog-input-value"
              />
            </div>
            {autoAlertLevel && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Alert:</span>
                {getAlertBadge(autoAlertLevel)}
              </div>
            )}
            <div className="space-y-2">
              <Label>Analysis Report URL</Label>
              <Input
                value={formData.analysisReportUrl}
                onChange={(e) => setFormData({ ...formData, analysisReportUrl: e.target.value })}
                placeholder="Link to report"
                data-testid="dialog-input-report"
              />
            </div>
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="Optional notes"
                data-testid="dialog-input-remarks"
                className="resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-dialog-submit">
              {createMutation.isPending ? "Saving..." : "Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
