import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  BarChart3,
  Gauge,
  Clock,
  TrendingUp,
  Timer,
  Zap,
  Wrench,
  ArrowUpDown,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { Equipment, MaintenanceWorkOrder } from "@shared/schema";

type TimePeriod = "month" | "quarter" | "year";

function formatNumber(value: string | number | null | undefined, decimals = 0) {
  if (value === null || value === undefined) return "-";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "-";
  return num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export default function EquipmentComparisonPage() {
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("month");
  const [sortBy, setSortBy] = useState<string>("oee");

  const { data: equipmentList = [], isLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: maintenanceOrders = [] } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
  });

  const equipmentTypes = useMemo(() => {
    const types = new Set(equipmentList.filter(e => e.isActive !== false).map(e => e.equipmentType));
    return Array.from(types).sort();
  }, [equipmentList]);

  const filteredByType = useMemo(() => {
    if (!selectedType) return [];
    return equipmentList.filter(e => e.isActive !== false && e.equipmentType === selectedType);
  }, [equipmentList, selectedType]);

  const selectedEquipment = useMemo(() => {
    return filteredByType.filter(e => selectedIds.has(e.id));
  }, [filteredByType, selectedIds]);

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setSelectedIds(new Set());
  };

  const toggleEquipment = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        if (newSet.size < 4) {
          newSet.add(id);
        }
      }
      return newSet;
    });
  };

  const getMaintenanceCount = (equipmentId: string) => {
    return maintenanceOrders.filter(mwo => mwo.equipmentId === equipmentId).length;
  };

  const getBreakdownCount = (equipmentId: string) => {
    return maintenanceOrders.filter(
      mwo => mwo.equipmentId === equipmentId && mwo.workOrderType === "BREAKDOWN"
    ).length;
  };

  const comparisonData = useMemo(() => {
    return selectedEquipment.map(eq => {
      const oee = eq.efficiencyRating ? parseFloat(eq.efficiencyRating) : 0;
      const mtbf = eq.mtbf ? parseFloat(eq.mtbf) : 0;
      const mttr = eq.mttr ? parseFloat(eq.mttr) : 0;
      const totalHours = eq.totalOperatingHours ? parseFloat(eq.totalOperatingHours) : 0;
      const powerKw = eq.powerConsumptionKw ? parseFloat(eq.powerConsumptionKw) : 0;
      const hourlyCost = eq.hourlyOperatingCost ? parseFloat(eq.hourlyOperatingCost) : 0;
      const mwoCount = getMaintenanceCount(eq.id);
      const breakdownCount = getBreakdownCount(eq.id);

      return {
        id: eq.id,
        name: eq.equipmentName,
        code: eq.equipmentCode,
        status: eq.status,
        oee,
        mtbf,
        mttr,
        totalHours,
        powerKw,
        hourlyCost,
        mwoCount,
        breakdownCount,
        capacityPerHour: eq.capacityPerHour ? parseFloat(eq.capacityPerHour) : 0,
      };
    }).sort((a, b) => {
      switch (sortBy) {
        case "oee": return b.oee - a.oee;
        case "mtbf": return b.mtbf - a.mtbf;
        case "mttr": return a.mttr - b.mttr;
        case "hours": return b.totalHours - a.totalHours;
        case "breakdowns": return a.breakdownCount - b.breakdownCount;
        default: return 0;
      }
    });
  }, [selectedEquipment, sortBy, maintenanceOrders]);

  const rankingData = useMemo(() => {
    return filteredByType.map(eq => {
      const oee = eq.efficiencyRating ? parseFloat(eq.efficiencyRating) : 0;
      const mtbf = eq.mtbf ? parseFloat(eq.mtbf) : 0;
      const mttr = eq.mttr ? parseFloat(eq.mttr) : 0;
      const totalHours = eq.totalOperatingHours ? parseFloat(eq.totalOperatingHours) : 0;
      const breakdownCount = getBreakdownCount(eq.id);

      return {
        id: eq.id,
        name: eq.equipmentName,
        code: eq.equipmentCode,
        status: eq.status,
        oee,
        mtbf,
        mttr,
        totalHours,
        breakdownCount,
        isSelected: selectedIds.has(eq.id),
      };
    }).sort((a, b) => b.oee - a.oee);
  }, [filteredByType, selectedIds, maintenanceOrders]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  const maxOee = Math.max(...comparisonData.map(d => d.oee), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Equipment Comparison</h1>
          <p className="text-sm text-muted-foreground">Compare performance metrics across machines of the same type</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Equipment Type</label>
              <Select value={selectedType} onValueChange={handleTypeChange}>
                <SelectTrigger data-testid="select-equipment-type">
                  <SelectValue placeholder="Select equipment type" />
                </SelectTrigger>
                <SelectContent>
                  {equipmentTypes.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Time Period</label>
              <Select value={timePeriod} onValueChange={(v) => setTimePeriod(v as TimePeriod)}>
                <SelectTrigger className="w-[140px]" data-testid="select-time-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px]" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oee">OEE (Best First)</SelectItem>
                  <SelectItem value="mtbf">MTBF (Best First)</SelectItem>
                  <SelectItem value="mttr">MTTR (Best First)</SelectItem>
                  <SelectItem value="hours">Operating Hours</SelectItem>
                  <SelectItem value="breakdowns">Breakdowns (Fewest)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!selectedType ? (
            <div className="text-center py-16 text-muted-foreground" data-testid="empty-type-prompt">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-40" />
              <p className="font-medium">Select an equipment type to begin</p>
              <p className="text-sm mt-1">Choose a type above to see and compare machines</p>
            </div>
          ) : filteredByType.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>No equipment found for type: {selectedType}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Select 2-4 machines to compare ({selectedIds.size}/4 selected)
                </p>
                <div className="flex flex-wrap gap-2">
                  {filteredByType.map(eq => (
                    <Button
                      key={eq.id}
                      variant={selectedIds.has(eq.id) ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleEquipment(eq.id)}
                      disabled={!selectedIds.has(eq.id) && selectedIds.size >= 4}
                      data-testid={`btn-select-${eq.id}`}
                    >
                      <Checkbox
                        checked={selectedIds.has(eq.id)}
                        className="mr-1.5 pointer-events-none"
                      />
                      {eq.equipmentName}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {comparisonData.length >= 2 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="h-5 w-5" />
                  OEE Comparison
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {comparisonData.map((d, idx) => (
                  <div key={d.id} className="space-y-1" data-testid={`oee-bar-${d.id}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium truncate">{d.name}</span>
                      <span className="text-sm font-bold">{d.oee}%</span>
                    </div>
                    <Progress value={(d.oee / 100) * 100} className="h-3" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Reliability (MTBF)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {comparisonData.map(d => {
                  const maxMtbf = Math.max(...comparisonData.map(x => x.mtbf), 1);
                  return (
                    <div key={d.id} className="space-y-1" data-testid={`mtbf-bar-${d.id}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium truncate">{d.name}</span>
                        <span className="text-sm font-bold">{d.mtbf > 0 ? `${formatNumber(d.mtbf, 1)} hrs` : "-"}</span>
                      </div>
                      <Progress value={maxMtbf > 0 ? (d.mtbf / maxMtbf) * 100 : 0} className="h-3" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpDown className="h-5 w-5" />
                Side-by-Side Metrics
              </CardTitle>
              <CardDescription>Detailed comparison of key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="w-full">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[160px]">Metric</TableHead>
                      {comparisonData.map(d => (
                        <TableHead key={d.id} className="text-center min-w-[130px]">
                          <div>
                            <p className="font-medium">{d.name}</p>
                            <p className="text-[11px] text-muted-foreground font-normal">{d.code}</p>
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><Gauge className="w-4 h-4 text-muted-foreground" /> OEE (%)</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center font-bold" data-testid={`metric-oee-${d.id}`}>
                          {d.oee}%
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-muted-foreground" /> MTBF (hrs)</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-mtbf-${d.id}`}>
                          {d.mtbf > 0 ? formatNumber(d.mtbf, 1) : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><Timer className="w-4 h-4 text-muted-foreground" /> MTTR (hrs)</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-mttr-${d.id}`}>
                          {d.mttr > 0 ? formatNumber(d.mttr, 1) : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-muted-foreground" /> Operating Hours</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-hours-${d.id}`}>
                          {formatNumber(d.totalHours, 0)}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-muted-foreground" /> Power (kW)</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-power-${d.id}`}>
                          {d.powerKw > 0 ? formatNumber(d.powerKw, 2) : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2"><Wrench className="w-4 h-4 text-muted-foreground" /> MWO Count</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-mwo-${d.id}`}>
                          {d.mwoCount}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">Breakdowns</div>
                      </TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-breakdowns-${d.id}`}>
                          <Badge variant={d.breakdownCount > 3 ? "destructive" : d.breakdownCount > 0 ? "secondary" : "outline"}>
                            {d.breakdownCount}
                          </Badge>
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Hourly Cost</TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-cost-${d.id}`}>
                          {d.hourlyCost > 0 ? `₹${formatNumber(d.hourlyCost, 2)}` : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Capacity/Hr</TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-capacity-${d.id}`}>
                          {d.capacityPerHour > 0 ? formatNumber(d.capacityPerHour, 2) : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Status</TableCell>
                      {comparisonData.map(d => (
                        <TableCell key={d.id} className="text-center" data-testid={`metric-status-${d.id}`}>
                          <Badge variant={d.status === "OPERATIONAL" ? "default" : d.status === "DOWN" ? "destructive" : "secondary"}>
                            {d.status}
                          </Badge>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ranking — All {selectedType} Machines</CardTitle>
              <CardDescription>Complete ranking of all machines of this type by OEE</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Rank</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead className="text-center">OEE</TableHead>
                    <TableHead className="text-center">MTBF</TableHead>
                    <TableHead className="text-center">MTTR</TableHead>
                    <TableHead className="text-center">Hours</TableHead>
                    <TableHead className="text-center">Breakdowns</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankingData.map((d, idx) => (
                    <TableRow
                      key={d.id}
                      className={d.isSelected ? "bg-primary/5" : ""}
                      data-testid={`ranking-row-${d.id}`}
                    >
                      <TableCell className="font-bold text-muted-foreground">#{idx + 1}</TableCell>
                      <TableCell className="font-medium">
                        {d.name}
                        {d.isSelected && <Badge variant="outline" className="ml-2 text-[10px]">Selected</Badge>}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{d.code}</TableCell>
                      <TableCell className="text-center font-bold">{d.oee}%</TableCell>
                      <TableCell className="text-center">{d.mtbf > 0 ? formatNumber(d.mtbf, 1) : "-"}</TableCell>
                      <TableCell className="text-center">{d.mttr > 0 ? formatNumber(d.mttr, 1) : "-"}</TableCell>
                      <TableCell className="text-center">{formatNumber(d.totalHours, 0)}</TableCell>
                      <TableCell className="text-center">{d.breakdownCount}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={d.status === "OPERATIONAL" ? "default" : d.status === "DOWN" ? "destructive" : "secondary"}>
                          {d.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedType && comparisonData.length > 0 && comparisonData.length < 2 && (
        <Card className="p-8 text-center">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-40" />
          <p className="text-muted-foreground font-medium">Select at least 2 machines to compare</p>
          <p className="text-sm text-muted-foreground mt-1">You have {selectedIds.size} selected. Choose {2 - selectedIds.size} more.</p>
        </Card>
      )}
    </div>
  );
}
