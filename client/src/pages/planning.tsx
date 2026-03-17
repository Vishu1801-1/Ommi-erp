import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Loader2, Play, Package, Calendar, AlertTriangle, CheckCircle, Factory, 
  TrendingUp, ChevronDown, ChevronRight, ExternalLink, Clock, FileText,
  Wrench, BarChart3, History, Info, ArrowRight
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

type ScheduleItem = {
  scheduleId: string;
  jobCardNumber: string;
  resourceName: string;
  scheduledStart: string;
  scheduledEnd: string;
};

type PlanningResult = {
  success: boolean;
  mrpRun: {
    id: string;
    runNumber: string;
    status: string;
    demandItems: number;
    supplyItems: number;
    plannedOrders: number;
    shortages: number;
  };
  apsScheduling: {
    schedulesCreated: number;
    jobCardsScheduled: number;
    resourcesUsed: number;
    skippedAlreadyScheduled?: number;
    totalJobCards?: number;
    schedules: ScheduleItem[];
  };
  capacityAnalysis: {
    avgUtilization: string;
    bottlenecks: number;
    underutilized: number;
  };
  processingTimeMs: number;
};

type MrpRun = {
  id: string;
  runNumber: string;
  status: string;
  startTime: string;
  endTime: string | null;
  demandItemsCount: number | null;
  supplyItemsCount: number | null;
  plannedOrdersCount: number | null;
  shortagesCount: number | null;
};

type PlanningStep = {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed';
};

export default function PlanningPage() {
  const { toast } = useToast();
  const [lastResult, setLastResult] = useState<PlanningResult | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['schedules']));
  const [planningSteps, setPlanningSteps] = useState<PlanningStep[]>([
    { id: 'mrp', label: 'Running MRP (Material Requirements Planning)', status: 'pending' },
    { id: 'aps', label: 'Running APS (Production Scheduling)', status: 'pending' },
    { id: 'capacity', label: 'Analyzing Capacity', status: 'pending' },
  ]);

  const { data: mrpRunsData, isLoading: runsLoading } = useQuery<{ data: MrpRun[]; pagination: any }>({
    queryKey: ["/api/mrp/runs"],
  });
  const mrpRuns = mrpRunsData?.data ?? [];

  const { data: productionSchedules } = useQuery<any[]>({
    queryKey: ["/api/aps/schedule"],
  });

  const { data: jobCardsData } = useQuery<{ jobCards: any[] }>({
    queryKey: ["/api/mes/job-cards"],
  });
  const jobCards = jobCardsData?.jobCards ?? [];

  const latestRun = mrpRuns?.[0];

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const runPlanningMutation = useMutation({
    mutationFn: async () => {
      setPlanningSteps(steps => steps.map(s => 
        s.id === 'mrp' ? { ...s, status: 'running' as const } : s
      ));

      const response = await apiRequest("POST", "/api/planning/run", {
        planningHorizonDays: 90,
      });
      return response.json();
    },
    onSuccess: (data: PlanningResult) => {
      setPlanningSteps(steps => steps.map(s => ({ ...s, status: 'completed' as const })));
      setLastResult(data);
      queryClient.invalidateQueries({ queryKey: ["/api/mrp/runs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule"] });
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/job-cards"] });
      toast({
        title: "Planning Complete",
        description: `Completed in ${(data.processingTimeMs / 1000).toFixed(1)}s`,
      });
    },
    onError: (error: Error) => {
      setPlanningSteps(steps => steps.map(s => ({ ...s, status: 'pending' as const })));
      toast({
        title: "Planning Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (runPlanningMutation.isPending) {
      const interval = setInterval(() => {
        setPlanningSteps(steps => {
          const runningIdx = steps.findIndex(s => s.status === 'running');
          if (runningIdx >= 0 && runningIdx < steps.length - 1) {
            return steps.map((s, i) => ({
              ...s,
              status: i < runningIdx + 1 ? 'completed' as const : 
                     i === runningIdx + 1 ? 'running' as const : 'pending' as const
            }));
          }
          return steps;
        });
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [runPlanningMutation.isPending]);

  const scheduledJobCardCount = productionSchedules?.length || 0;
  const totalJobCardCount = jobCards?.filter(jc => 
    ['PENDING', 'IN_PROGRESS'].includes(jc.status || '')
  ).length || 0;
  const unscheduledCount = Math.max(0, totalJobCardCount - scheduledJobCardCount);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Production Planning</h1>
          <p className="text-muted-foreground">
            Unified MRP + APS execution with one click
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            size="lg"
            onClick={() => runPlanningMutation.mutate()}
            disabled={runPlanningMutation.isPending}
            data-testid="button-run-planning"
            className="gap-2"
          >
            {runPlanningMutation.isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-5 w-5" />
                Run Planning
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalJobCardCount}</p>
                <p className="text-xs text-muted-foreground">Active Job Cards</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{scheduledJobCardCount}</p>
                <p className="text-xs text-muted-foreground">Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{unscheduledCount}</p>
                <p className="text-xs text-muted-foreground">Awaiting Schedule</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <History className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{mrpRuns?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Planning Runs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {runPlanningMutation.isPending && (
        <Card>
          <CardContent className="py-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="font-medium">Running Planning Process...</span>
              </div>
              <div className="space-y-3">
                {planningSteps.map((step, index) => (
                  <div key={step.id} className="flex items-center gap-3">
                    {step.status === 'completed' ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : step.status === 'running' ? (
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted" />
                    )}
                    <span className={step.status === 'pending' ? 'text-muted-foreground' : ''}>
                      {step.label}
                    </span>
                    {step.status === 'running' && (
                      <Badge variant="outline" className="ml-auto">In Progress</Badge>
                    )}
                    {step.status === 'completed' && (
                      <Badge variant="secondary" className="ml-auto">Done</Badge>
                    )}
                  </div>
                ))}
              </div>
              <Progress value={
                (planningSteps.filter(s => s.status === 'completed').length / planningSteps.length) * 100
              } className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {lastResult && !runPlanningMutation.isPending && (
        <div className="space-y-6">
          <Card className="border-green-500/30 bg-green-500/5">
            <CardContent className="py-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <div>
                    <p className="font-medium">Planning Completed Successfully</p>
                    <p className="text-sm text-muted-foreground">
                      {lastResult.mrpRun.runNumber} • {(lastResult.processingTimeMs / 1000).toFixed(1)}s
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href="/mrp">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Package className="h-4 w-4" />
                      MRP Details
                    </Button>
                  </Link>
                  <Link href="/aps">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Calendar className="h-4 w-4" />
                      Gantt View
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  MRP Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Demand Items</span>
                    <span className="font-medium" data-testid="text-demand-items">
                      {lastResult.mrpRun.demandItems}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Supply Items</span>
                    <span className="font-medium">{lastResult.mrpRun.supplyItems}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Planned Orders</span>
                    <span className="font-medium">{lastResult.mrpRun.plannedOrders}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shortages</span>
                    <Badge variant={lastResult.mrpRun.shortages > 0 ? "destructive" : "secondary"}>
                      {lastResult.mrpRun.shortages}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  APS Scheduling
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">New Schedules</span>
                    <span className="font-medium" data-testid="text-schedules-created">
                      {lastResult.apsScheduling.schedulesCreated}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Resources Used</span>
                    <span className="font-medium">{lastResult.apsScheduling.resourcesUsed}</span>
                  </div>
                  {lastResult.apsScheduling.schedulesCreated === 0 && (
                    <div className="pt-2 border-t">
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Info className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>All active job cards are already scheduled. New schedules will be created when new job cards are added.</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Capacity Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Utilization</span>
                    <span className="font-medium">{lastResult.capacityAnalysis.avgUtilization}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bottlenecks</span>
                    <Badge variant={lastResult.capacityAnalysis.bottlenecks > 0 ? "destructive" : "secondary"}>
                      {lastResult.capacityAnalysis.bottlenecks}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Underutilized</span>
                    <Badge variant="outline">{lastResult.capacityAnalysis.underutilized}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {lastResult.apsScheduling.schedules.length > 0 && (
            <Collapsible 
              open={expandedSections.has('schedules')}
              onOpenChange={() => toggleSection('schedules')}
            >
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover-elevate">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Factory className="h-4 w-4" />
                        Newly Scheduled Jobs ({lastResult.apsScheduling.schedules.length})
                      </CardTitle>
                      {expandedSections.has('schedules') ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <ScrollArea className="h-[300px]">
                      <div className="space-y-2">
                        {lastResult.apsScheduling.schedules.map((schedule) => (
                          <div
                            key={schedule.scheduleId}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                          >
                            <div className="flex items-center gap-3">
                              <Badge variant="outline">{schedule.jobCardNumber}</Badge>
                              <ArrowRight className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">{schedule.resourceName}</span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(schedule.scheduledStart).toLocaleDateString()} •{" "}
                              {new Date(schedule.scheduledStart).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })} - {new Date(schedule.scheduledEnd).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {lastResult.mrpRun.shortages > 0 && (
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-yellow-600 dark:text-yellow-500">
                  <AlertTriangle className="h-4 w-4" />
                  Action Required: {lastResult.mrpRun.shortages} Material Shortages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Material shortages were detected during the MRP run. Review the planned orders and 
                  release them to purchase requisitions to resolve these shortages before they impact production.
                </p>
                <div className="flex gap-2">
                  <Link href="/mrp">
                    <Button className="gap-2">
                      <Package className="h-4 w-4" />
                      Review Shortages
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {!lastResult && !runPlanningMutation.isPending && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="history">Run History</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardContent className="py-8">
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Play className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-lg">Ready to Run Planning</p>
                    <p className="text-sm text-muted-foreground max-w-lg mt-1">
                      The unified planning process will analyze demand from sales orders and job cards,
                      check material availability, identify shortages, and automatically schedule
                      production on your equipment.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-4 justify-center">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <span className="text-blue-500 font-medium">1</span>
                      </div>
                      <span>MRP: Demand & Supply Analysis</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="h-8 w-8 rounded-full bg-green-500/10 flex items-center justify-center">
                        <span className="text-green-500 font-medium">2</span>
                      </div>
                      <span>APS: Production Scheduling</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
                        <span className="text-emerald-500 font-medium">3</span>
                      </div>
                      <span>Capacity Analysis</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {unscheduledCount > 0 && (
              <Card className="border-blue-500/30 bg-blue-500/5">
                <CardContent className="py-4">
                  <div className="flex items-center gap-3">
                    <Info className="h-5 w-5 text-blue-500" />
                    <p className="text-sm">
                      <span className="font-medium">{unscheduledCount} job card{unscheduledCount !== 1 ? 's' : ''}</span>{" "}
                      awaiting scheduling. Run planning to automatically assign them to production resources.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/mrp">
                <Card className="hover-elevate cursor-pointer h-full">
                  <CardContent className="py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <Package className="h-6 w-6 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-medium">MRP Dashboard</p>
                        <p className="text-sm text-muted-foreground">View demand, supply & shortages</p>
                      </div>
                      <ExternalLink className="h-4 w-4 ml-auto text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/aps">
                <Card className="hover-elevate cursor-pointer h-full">
                  <CardContent className="py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-green-500" />
                      </div>
                      <div>
                        <p className="font-medium">Gantt Planning Board</p>
                        <p className="text-sm text-muted-foreground">Visual production schedule</p>
                      </div>
                      <ExternalLink className="h-4 w-4 ml-auto text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/equipment">
                <Card className="hover-elevate cursor-pointer h-full">
                  <CardContent className="py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                        <Wrench className="h-6 w-6 text-orange-500" />
                      </div>
                      <div>
                        <p className="font-medium">Equipment</p>
                        <p className="text-sm text-muted-foreground">Manage scheduling resources</p>
                      </div>
                      <ExternalLink className="h-4 w-4 ml-auto text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {runsLoading ? (
              <Card>
                <CardContent className="py-12 flex justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </CardContent>
              </Card>
            ) : mrpRuns && mrpRuns.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5" />
                    Recent Planning Runs
                  </CardTitle>
                  <CardDescription>Last {Math.min(10, mrpRuns.length)} runs</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {mrpRuns.slice(0, 10).map((run) => (
                        <div
                          key={run.id}
                          className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                        >
                          <div className="flex items-center gap-4">
                            <Badge variant={run.status === 'COMPLETED' ? 'secondary' : 'outline'}>
                              {run.runNumber}
                            </Badge>
                            <div>
                              <p className="text-sm font-medium">
                                {new Date(run.startTime).toLocaleDateString()} at{" "}
                                {new Date(run.startTime).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {run.demandItemsCount || 0} demand • {run.plannedOrdersCount || 0} planned orders • {run.shortagesCount || 0} shortages
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={run.status === 'COMPLETED' ? 'secondary' : 
                                    run.status === 'FAILED' ? 'destructive' : 'outline'}
                          >
                            {run.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No planning runs yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Click "Run Planning" to execute your first planning run
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
