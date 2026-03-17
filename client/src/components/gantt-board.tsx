import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  Package,
  Layers,
  Plus,
} from "lucide-react";
import { format, addDays, startOfDay, endOfDay, startOfWeek, addHours, differenceInMinutes, isWithinInterval, isSameDay } from "date-fns";
import type { SchedulingResource, ProductionSchedule } from "@shared/schema";

type ViewMode = "day" | "week";

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  SCHEDULED: { bg: "bg-blue-500", border: "border-blue-600", text: "text-white" },
  IN_PROGRESS: { bg: "bg-yellow-500", border: "border-yellow-600", text: "text-black" },
  COMPLETED: { bg: "bg-green-500", border: "border-green-600", text: "text-white" },
  DELAYED: { bg: "bg-red-500", border: "border-red-600", text: "text-white" },
  CANCELLED: { bg: "bg-gray-400", border: "border-gray-500", text: "text-white" },
};

const getStatusColor = (status: string) => {
  return STATUS_COLORS[status] || STATUS_COLORS.SCHEDULED;
};

interface GanttBoardProps {
  onAddSchedule?: (resourceId: string, startTime: Date) => void;
}

export function GanttBoard({ onAddSchedule }: GanttBoardProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ resourceId: string; startTime: Date } | null>(null);

  const { data: resources = [], isLoading: resourcesLoading } = useQuery<SchedulingResource[]>({
    queryKey: ["/api/aps/resources"],
  });

  const dateParam = format(currentDate, "yyyy-MM-dd");
  const { data: schedules = [], isLoading: schedulesLoading } = useQuery<ProductionSchedule[]>({
    queryKey: ["/api/aps/schedule"],
  });

  const activeResources = useMemo(() => {
    return resources.filter(r => r.isActive);
  }, [resources]);

  const timeSlots = useMemo(() => {
    if (viewMode === "day") {
      const slots = [];
      for (let hour = 0; hour < 24; hour++) {
        slots.push({
          label: format(addHours(startOfDay(currentDate), hour), "HH:00"),
          start: addHours(startOfDay(currentDate), hour),
          end: addHours(startOfDay(currentDate), hour + 1),
        });
      }
      return slots;
    } else {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const slots = [];
      for (let day = 0; day < 7; day++) {
        const date = addDays(weekStart, day);
        slots.push({
          label: format(date, "EEE d"),
          start: startOfDay(date),
          end: endOfDay(date),
        });
      }
      return slots;
    }
  }, [viewMode, currentDate]);

  const filteredSchedules = useMemo(() => {
    if (!schedules.length) return [];
    
    const rangeStart = timeSlots[0]?.start;
    const rangeEnd = timeSlots[timeSlots.length - 1]?.end;
    
    if (!rangeStart || !rangeEnd) return [];
    
    return schedules.filter(schedule => {
      const start = new Date(schedule.scheduledStartTime);
      const end = new Date(schedule.scheduledEndTime);
      return (
        isWithinInterval(start, { start: rangeStart, end: rangeEnd }) ||
        isWithinInterval(end, { start: rangeStart, end: rangeEnd }) ||
        (start <= rangeStart && end >= rangeEnd)
      );
    });
  }, [schedules, timeSlots]);

  const schedulesByResource = useMemo(() => {
    const map: Record<string, ProductionSchedule[]> = {};
    activeResources.forEach(r => {
      map[r.id] = [];
    });
    filteredSchedules.forEach(schedule => {
      if (map[schedule.resourceId]) {
        map[schedule.resourceId].push(schedule);
      }
    });
    return map;
  }, [filteredSchedules, activeResources]);

  const getSchedulePosition = (schedule: ProductionSchedule) => {
    const rangeStart = timeSlots[0]?.start;
    const rangeEnd = timeSlots[timeSlots.length - 1]?.end;
    
    if (!rangeStart || !rangeEnd) return { left: 0, width: 0 };
    
    const scheduleStart = new Date(schedule.scheduledStartTime);
    const scheduleEnd = new Date(schedule.scheduledEndTime);
    
    const totalMinutes = differenceInMinutes(rangeEnd, rangeStart);
    const startOffset = Math.max(0, differenceInMinutes(scheduleStart, rangeStart));
    const endOffset = Math.min(totalMinutes, differenceInMinutes(scheduleEnd, rangeStart));
    
    const left = (startOffset / totalMinutes) * 100;
    const width = ((endOffset - startOffset) / totalMinutes) * 100;
    
    return { left: `${left}%`, width: `${Math.max(width, 1)}%` };
  };

  const getCurrentTimePosition = () => {
    const now = new Date();
    const rangeStart = timeSlots[0]?.start;
    const rangeEnd = timeSlots[timeSlots.length - 1]?.end;
    
    if (!rangeStart || !rangeEnd) return null;
    
    if (!isWithinInterval(now, { start: rangeStart, end: rangeEnd })) return null;
    
    const totalMinutes = differenceInMinutes(rangeEnd, rangeStart);
    const currentOffset = differenceInMinutes(now, rangeStart);
    
    return `${(currentOffset / totalMinutes) * 100}%`;
  };

  const handlePrevious = () => {
    setCurrentDate(prev => addDays(prev, viewMode === "day" ? -1 : -7));
  };

  const handleNext = () => {
    setCurrentDate(prev => addDays(prev, viewMode === "day" ? 1 : 7));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleEmptySlotClick = (resourceId: string, slotIndex: number) => {
    const slot = timeSlots[slotIndex];
    if (slot) {
      setSelectedSlot({ resourceId, startTime: slot.start });
      setAddDialogOpen(true);
    }
  };

  const currentTimePosition = getCurrentTimePosition();

  const getDateRangeLabel = () => {
    if (viewMode === "day") {
      return format(currentDate, "EEEE, MMMM d, yyyy");
    } else {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = addDays(weekStart, 6);
      return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d, yyyy")}`;
    }
  };

  const isLoading = resourcesLoading || schedulesLoading;

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Layers className="w-5 h-5" />
              Gantt Planning Board
            </CardTitle>
            <CardDescription>
              Visual resource scheduling and capacity planning
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
              <SelectTrigger className="w-[120px]" data-testid="select-view-mode">
                <CalendarDays className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day View</SelectItem>
                <SelectItem value="week">Week View</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center border rounded-md">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                data-testid="button-prev"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToday}
                data-testid="button-today"
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                data-testid="button-next"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <span className="text-sm font-medium text-muted-foreground min-w-[180px]" data-testid="text-date-range">
              {getDateRangeLabel()}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-muted-foreground">Loading schedule...</div>
          </div>
        ) : activeResources.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Layers className="w-12 h-12 mb-4 opacity-50" />
            <p>No resources configured</p>
            <p className="text-sm">Add scheduling resources to see the Gantt chart</p>
          </div>
        ) : (
          <ScrollArea className="w-full">
            <div className="min-w-[900px]">
              <div className="flex border-b">
                <div className="w-48 flex-shrink-0 p-2 border-r bg-muted/30 font-medium text-sm">
                  Resource
                </div>
                <div className="flex-1 flex">
                  {timeSlots.map((slot, index) => (
                    <div
                      key={index}
                      className="flex-1 p-2 text-center text-xs text-muted-foreground border-r last:border-r-0"
                      style={{ minWidth: viewMode === "day" ? "40px" : "80px" }}
                    >
                      {slot.label}
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                {currentTimePosition && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20 pointer-events-none"
                    style={{ left: `calc(192px + (100% - 192px) * ${parseFloat(currentTimePosition) / 100})` }}
                    data-testid="current-time-indicator"
                  >
                    <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
                  </div>
                )}

                {activeResources.map((resource, resourceIndex) => {
                  const resourceSchedules = schedulesByResource[resource.id] || [];
                  
                  return (
                    <div
                      key={resource.id}
                      className={`flex border-b last:border-b-0 min-h-[48px] ${
                        resourceIndex % 2 === 0 ? "bg-background" : "bg-muted/20"
                      }`}
                      data-testid={`gantt-row-${resource.id}`}
                    >
                      <div className="w-48 flex-shrink-0 p-2 border-r flex flex-col justify-center">
                        <div className="font-medium text-sm truncate" title={resource.resourceName}>
                          {resource.resourceName}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {resource.availableHoursPerDay || 8}h/day
                          <span className="mx-1">·</span>
                          <Badge variant="outline" className="text-xs px-1 py-0">
                            {resource.resourceType}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex-1 relative">
                        <div className="absolute inset-0 flex">
                          {timeSlots.map((slot, slotIndex) => (
                            <div
                              key={slotIndex}
                              className="flex-1 border-r last:border-r-0 border-dashed border-muted hover-elevate cursor-pointer"
                              style={{ minWidth: viewMode === "day" ? "40px" : "80px" }}
                              onClick={() => handleEmptySlotClick(resource.id, slotIndex)}
                              data-testid={`gantt-slot-${resource.id}-${slotIndex}`}
                            />
                          ))}
                        </div>

                        {resourceSchedules.map((schedule) => {
                          const position = getSchedulePosition(schedule);
                          const colors = getStatusColor(schedule.status || "SCHEDULED");
                          
                          return (
                            <Tooltip key={schedule.id}>
                              <TooltipTrigger asChild>
                                <div
                                  className={`absolute top-1 bottom-1 rounded cursor-pointer transition-all hover:opacity-90 hover:scale-[1.02] flex items-center px-2 overflow-hidden ${colors.bg} ${colors.border} ${colors.text} border z-10`}
                                  style={{
                                    left: position.left,
                                    width: position.width,
                                  }}
                                  data-testid={`gantt-schedule-${schedule.id}`}
                                >
                                  <span className="text-xs font-medium truncate">
                                    {schedule.workOrderId}
                                  </span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-xs">
                                <div className="space-y-2">
                                  <div className="font-semibold flex items-center gap-2">
                                    <Package className="w-4 h-4" />
                                    {schedule.workOrderId}
                                  </div>
                                  <div className="text-xs space-y-1">
                                    <div className="flex justify-between gap-4">
                                      <span className="text-muted-foreground">Status:</span>
                                      <Badge variant="secondary" className="text-xs">
                                        {schedule.status}
                                      </Badge>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                      <span className="text-muted-foreground">Quantity:</span>
                                      <span>{schedule.scheduledQuantity}</span>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                      <span className="text-muted-foreground">Start:</span>
                                      <span>{format(new Date(schedule.scheduledStartTime), "MMM d, HH:mm")}</span>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                      <span className="text-muted-foreground">End:</span>
                                      <span>{format(new Date(schedule.scheduledEndTime), "MMM d, HH:mm")}</span>
                                    </div>
                                    {schedule.jobCardId && (
                                      <div className="flex justify-between gap-4">
                                        <span className="text-muted-foreground">Job Card:</span>
                                        <span>{schedule.jobCardId}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
          <span className="text-muted-foreground">Status:</span>
          {Object.entries(STATUS_COLORS).map(([status, colors]) => (
            <div key={status} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded ${colors.bg}`} />
              <span className="text-muted-foreground">{status.replace("_", " ")}</span>
            </div>
          ))}
        </div>
      </CardContent>

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Schedule
            </DialogTitle>
            <DialogDescription>
              Schedule a new production job for this time slot.
            </DialogDescription>
          </DialogHeader>
          {selectedSlot && (
            <div className="space-y-4">
              <div className="text-sm">
                <p className="text-muted-foreground">Resource:</p>
                <p className="font-medium">
                  {activeResources.find(r => r.id === selectedSlot.resourceId)?.resourceName || selectedSlot.resourceId}
                </p>
              </div>
              <div className="text-sm">
                <p className="text-muted-foreground">Start Time:</p>
                <p className="font-medium">
                  {format(selectedSlot.startTime, "EEEE, MMMM d, yyyy 'at' HH:mm")}
                </p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (onAddSchedule && selectedSlot) {
                      onAddSchedule(selectedSlot.resourceId, selectedSlot.startTime);
                    }
                    setAddDialogOpen(false);
                  }}
                  data-testid="button-confirm-add-schedule"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Schedule
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
