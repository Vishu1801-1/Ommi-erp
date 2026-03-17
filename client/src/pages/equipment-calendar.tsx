import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
} from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, addWeeks, addMonths, subWeeks, subMonths, isSameDay, isWithinInterval, eachDayOfInterval, parseISO } from "date-fns";
import type { Equipment, MaintenanceWorkOrder } from "@shared/schema";

interface ProductionScheduleItem {
  id: string;
  scheduledDate: string | null;
  startTime: string | null;
  endTime: string | null;
  productId: string | null;
  productName: string | null;
  partNumber: string | null;
  plannedQty: number | null;
  status: string | null;
  resourceId: string | null;
}

type ViewMode = "week" | "month";

interface BlockDetail {
  type: "operational" | "down" | "maintenance" | "production";
  label: string;
  description: string;
  date: string;
  equipmentName: string;
}

function getEquipmentDayStatus(
  eq: Equipment,
  day: Date,
  maintenanceOrders: MaintenanceWorkOrder[],
  schedules: ProductionScheduleItem[]
): { color: string; status: string; details: BlockDetail[] } {
  const details: BlockDetail[] = [];
  const dayStr = format(day, "yyyy-MM-dd");

  const eqMwos = maintenanceOrders.filter(mwo => {
    if (mwo.equipmentId !== eq.id) return false;
    if (mwo.status === "CANCELLED" || mwo.status === "COMPLETED") return false;
    if (mwo.plannedStartDate) {
      const start = mwo.plannedStartDate;
      const end = mwo.plannedEndDate || mwo.plannedStartDate;
      return dayStr >= start && dayStr <= end;
    }
    if (mwo.reportedDate) {
      return dayStr === mwo.reportedDate;
    }
    return false;
  });

  if (eqMwos.length > 0) {
    eqMwos.forEach(mwo => {
      details.push({
        type: "maintenance",
        label: `${mwo.mwoNumber} - ${mwo.workOrderType}`,
        description: mwo.problemDescription || "Scheduled maintenance",
        date: dayStr,
        equipmentName: eq.equipmentName,
      });
    });
  }

  const eqSchedules = schedules.filter(s => {
    if (!s.scheduledDate) return false;
    return s.scheduledDate === dayStr && s.resourceId === eq.id;
  });

  if (eqSchedules.length > 0) {
    eqSchedules.forEach(s => {
      details.push({
        type: "production",
        label: `${s.partNumber || "Job"} - ${s.productName || ""}`,
        description: `Planned Qty: ${s.plannedQty || "-"}`,
        date: dayStr,
        equipmentName: eq.equipmentName,
      });
    });
  }

  if (eq.status === "DOWN") {
    details.push({
      type: "down",
      label: "Equipment Down",
      description: "Equipment is currently in DOWN status",
      date: dayStr,
      equipmentName: eq.equipmentName,
    });
    return { color: "bg-red-500/80 dark:bg-red-600/60", status: "down", details };
  }

  if (eqMwos.length > 0) {
    return { color: "bg-amber-400/80 dark:bg-amber-500/60", status: "maintenance", details };
  }

  if (eqSchedules.length > 0) {
    return { color: "bg-blue-500/80 dark:bg-blue-600/60", status: "production", details };
  }

  if (eq.status === "OPERATIONAL") {
    details.push({
      type: "operational",
      label: "Available",
      description: "Equipment is operational and available",
      date: dayStr,
      equipmentName: eq.equipmentName,
    });
    return { color: "bg-green-500/60 dark:bg-green-600/40", status: "operational", details };
  }

  return { color: "bg-muted", status: "standby", details };
}

export default function EquipmentCalendarPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEquipmentType, setSelectedEquipmentType] = useState<string>("all");
  const [selectedBlock, setSelectedBlock] = useState<BlockDetail[] | null>(null);

  const { data: equipmentList = [], isLoading: isLoadingEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: maintenanceOrders = [] } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
  });

  const { data: schedules = [] } = useQuery<ProductionScheduleItem[]>({
    queryKey: ["/api/aps/schedule"],
  });

  const equipmentTypes = useMemo(() => {
    const types = new Set(equipmentList.map(e => e.equipmentType));
    return Array.from(types).sort();
  }, [equipmentList]);

  const filteredEquipment = useMemo(() => {
    return equipmentList
      .filter(e => e.isActive !== false)
      .filter(e => selectedEquipmentType === "all" || e.equipmentType === selectedEquipmentType);
  }, [equipmentList, selectedEquipmentType]);

  const days = useMemo(() => {
    if (viewMode === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return eachDayOfInterval({ start, end });
    } else {
      const start = startOfMonth(currentDate);
      const end = endOfMonth(currentDate);
      return eachDayOfInterval({ start, end });
    }
  }, [viewMode, currentDate]);

  const navigateBack = () => {
    if (viewMode === "week") {
      setCurrentDate(prev => subWeeks(prev, 1));
    } else {
      setCurrentDate(prev => subMonths(prev, 1));
    }
  };

  const navigateForward = () => {
    if (viewMode === "week") {
      setCurrentDate(prev => addWeeks(prev, 1));
    } else {
      setCurrentDate(prev => addMonths(prev, 1));
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const headerLabel = viewMode === "week"
    ? `${format(days[0], "dd MMM")} - ${format(days[days.length - 1], "dd MMM yyyy")}`
    : format(currentDate, "MMMM yyyy");

  if (isLoadingEquipment) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Equipment Availability Calendar</h1>
          <p className="text-sm text-muted-foreground">Visual overview of equipment status and bookings</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={navigateBack} data-testid="button-prev">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="default" onClick={goToToday} data-testid="button-today">
                Today
              </Button>
              <Button variant="outline" size="icon" onClick={navigateForward} data-testid="button-next">
                <ChevronRight className="h-4 w-4" />
              </Button>
              <span className="font-medium text-lg ml-2" data-testid="text-date-range">{headerLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedEquipmentType} onValueChange={setSelectedEquipmentType}>
                <SelectTrigger className="w-[180px]" data-testid="select-equipment-type">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {equipmentTypes.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
                <SelectTrigger className="w-[120px]" data-testid="select-view-mode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Week</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-green-500/60 dark:bg-green-600/40" />
              <span className="text-xs text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-red-500/80 dark:bg-red-600/60" />
              <span className="text-xs text-muted-foreground">Down</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-amber-400/80 dark:bg-amber-500/60" />
              <span className="text-xs text-muted-foreground">Maintenance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-blue-500/80 dark:bg-blue-600/60" />
              <span className="text-xs text-muted-foreground">Production</span>
            </div>
          </div>

          <ScrollArea className={viewMode === "month" ? "h-[600px]" : ""}>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" data-testid="calendar-grid">
                <thead>
                  <tr>
                    <th className="text-left p-2 text-sm font-medium text-muted-foreground border-b min-w-[160px] sticky left-0 bg-background z-10">Equipment</th>
                    {days.map(day => (
                      <th
                        key={day.toISOString()}
                        className={`p-1.5 text-center text-xs font-medium border-b min-w-[40px] ${
                          isSameDay(day, new Date()) ? "bg-primary/10 text-primary" : "text-muted-foreground"
                        }`}
                      >
                        <div>{format(day, "EEE")}</div>
                        <div className="font-bold">{format(day, "d")}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredEquipment.length === 0 ? (
                    <tr>
                      <td colSpan={days.length + 1} className="text-center py-12 text-muted-foreground">
                        No equipment found
                      </td>
                    </tr>
                  ) : (
                    filteredEquipment.map(eq => (
                      <tr key={eq.id} data-testid={`calendar-row-${eq.id}`}>
                        <td className="p-2 border-b sticky left-0 bg-background z-10">
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="text-sm font-medium truncate max-w-[140px]">{eq.equipmentName}</p>
                              <p className="text-[11px] text-muted-foreground">{eq.equipmentCode}</p>
                            </div>
                          </div>
                        </td>
                        {days.map(day => {
                          const { color, status, details } = getEquipmentDayStatus(eq, day, maintenanceOrders, schedules);
                          return (
                            <td key={day.toISOString()} className="p-0.5 border-b">
                              <button
                                className={`w-full h-7 rounded-sm ${color} hover-elevate cursor-pointer`}
                                onClick={() => details.length > 0 && setSelectedBlock(details)}
                                data-testid={`cell-${eq.id}-${format(day, "yyyy-MM-dd")}`}
                                title={`${eq.equipmentName} - ${status}`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={!!selectedBlock} onOpenChange={() => setSelectedBlock(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Block Details
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3" data-testid="block-details">
            {selectedBlock?.map((detail, idx) => (
              <Card key={idx} className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-3 h-3 rounded-sm mt-1 flex-shrink-0 ${
                    detail.type === "operational" ? "bg-green-500" :
                    detail.type === "down" ? "bg-red-500" :
                    detail.type === "maintenance" ? "bg-amber-400" :
                    "bg-blue-500"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{detail.label}</p>
                    <p className="text-xs text-muted-foreground">{detail.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {detail.equipmentName} | {detail.date}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] flex-shrink-0">
                    {detail.type}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
