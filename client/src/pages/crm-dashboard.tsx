import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  TrendingUp, TrendingDown, Target, Clock, AlertCircle, CheckCircle2,
  Phone, Mail, MapPin, Users, MessageSquare, StickyNote, MonitorPlay,
  ArrowRight, Activity,
} from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CrmActivity } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

function formatCr(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
  return `₹${val.toLocaleString("en-IN")}`;
}

const ACTIVITY_ICONS: Record<string, any> = {
  CALL: Phone, EMAIL: Mail, VISIT: MapPin, MEETING: Users,
  WHATSAPP: MessageSquare, NOTE: StickyNote, DEMO: MonitorPlay,
};
const ACTIVITY_COLORS: Record<string, string> = {
  CALL: "text-blue-600", EMAIL: "text-indigo-600", VISIT: "text-green-600",
  MEETING: "text-violet-600", WHATSAPP: "text-teal-600", NOTE: "text-muted-foreground", DEMO: "text-orange-600",
};

export default function CrmDashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/crm/analytics"],
  });

  const { data: recentActivities = [] } = useQuery<CrmActivity[]>({
    queryKey: ["/api/crm-activities"],
    queryFn: async () => {
      const res = await fetch("/api/crm-activities?limit=10");
      return res.json();
    },
  });

  const { data: overdueActivities = [] } = useQuery<CrmActivity[]>({
    queryKey: ["/api/crm-activities", "overdue"],
    queryFn: async () => {
      const res = await fetch("/api/crm-activities?overdue=true");
      return res.json();
    },
  });

  const markDoneMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/crm-activities/${id}`, { followUpDone: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crm-activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm/analytics"] });
    },
  });

  const { data: enquiries = [] } = useQuery<any[]>({
    queryKey: ["/api/enquiries"],
  });

  const { data: leads = [] } = useQuery<any[]>({
    queryKey: ["/api/leads"],
  });

  if (analyticsLoading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => <div key={i} className="h-28 bg-muted rounded" />)}
        </div>
      </div>
    );
  }

  const a = analytics || {};

  // Funnel data
  const funnelData = [
    { stage: "Leads", count: leads.length, value: leads.reduce((s: number, l: any) => s + parseFloat(l.estimatedAnnualValue || "0"), 0) },
    { stage: "Enquiries", count: enquiries.length, value: enquiries.reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0) },
    { stage: "Quoted", count: enquiries.filter((e: any) => e.status === "QUOTED").length, value: enquiries.filter((e: any) => e.status === "QUOTED").reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0) },
    { stage: "Won", count: enquiries.filter((e: any) => e.status === "WON").length, value: enquiries.filter((e: any) => e.status === "WON").reduce((s: number, e: any) => s + parseFloat(e.estimatedValue || "0"), 0) },
  ];

  const monthlyData = a.monthlyWonLost || [];

  const winRateColor = a.winRate90d >= 50 ? "text-green-600" : a.winRate90d >= 30 ? "text-amber-600" : "text-red-600";
  const overdueCount = overdueActivities.length;

  const STAGE_LABELS: Record<string, string> = {
    NEW: "New", UNDER_REVIEW: "Under Review", QUOTED: "Quoted", NEGOTIATION: "Negotiation",
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM Dashboard</h1>
          <p className="text-muted-foreground text-sm">Sales intelligence overview</p>
        </div>
        <div className="flex gap-2">
          <Link href="/crm/pipeline">
            <Button variant="outline" size="sm" data-testid="button-go-pipeline">
              Sales Pipeline <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Card data-testid="kpi-pipeline-value">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Target className="h-3.5 w-3.5" />Active Pipeline
            </div>
            <div className="text-xl font-bold">{formatCr(a.activePipelineValue || 0)}</div>
            <div className="text-xs text-muted-foreground mt-1">Weighted: {formatCr(a.weightedPipeline || 0)}</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-won-this-month">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <TrendingUp className="h-3.5 w-3.5 text-green-500" />Won This Month
            </div>
            <div className="text-xl font-bold">{formatCr(a.wonThisMonthValue || 0)}</div>
            <div className="text-xs text-muted-foreground mt-1">{a.wonThisMonthCount || 0} deals closed</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-win-rate">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Activity className="h-3.5 w-3.5" />Win Rate (90d)
            </div>
            <div className={`text-xl font-bold ${winRateColor}`}>{a.winRate90d || 0}%</div>
            <div className="text-xs text-muted-foreground mt-1">30-day: {a.winRate30d || 0}%</div>
          </CardContent>
        </Card>

        <Card data-testid="kpi-avg-cycle">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Clock className="h-3.5 w-3.5" />Avg Deal Cycle
            </div>
            <div className="text-xl font-bold">{a.avgCycleDays || 0}d</div>
            <div className="text-xs text-muted-foreground mt-1">Days to close</div>
          </CardContent>
        </Card>

        <Card
          className={overdueCount > 0 ? "border-red-200" : "border-green-200"}
          data-testid="kpi-overdue-followups"
        >
          <CardContent className="pt-4">
            <div className={`flex items-center gap-2 text-xs mb-1 ${overdueCount > 0 ? "text-red-600" : "text-green-600"}`}>
              {overdueCount > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Overdue Follow-ups
            </div>
            <div className={`text-xl font-bold ${overdueCount > 0 ? "text-red-600" : "text-green-600"}`}>
              {overdueCount}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {overdueCount === 0 ? "All caught up!" : "Need attention"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue Funnel</CardTitle>
            <CardDescription>Leads → Enquiries → Quoted → Won</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={funnelData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 12 }} width={80} />
                <Tooltip formatter={(v: any) => v.toLocaleString()} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Win/Loss</CardTitle>
            <CardDescription>Last 6 months performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData.slice(-6)} margin={{ right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="won" fill="#22c55e" name="Won" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lost" fill="#ef4444" name="Lost" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline by Stage + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Pipeline by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground text-xs border-b">
                  <th className="text-left pb-2">Stage</th>
                  <th className="text-right pb-2">Enquiries</th>
                  <th className="text-right pb-2">Value</th>
                  <th className="text-right pb-2">Avg Days</th>
                </tr>
              </thead>
              <tbody>
                {(a.pipelineByStage || []).map((row: any) => (
                  <tr key={row.stage} className="border-b last:border-0 hover-elevate">
                    <td className="py-2">
                      <Link href={`/crm/pipeline?stage=${row.stage}`}>
                        <span className="text-primary hover:underline cursor-pointer">
                          {STAGE_LABELS[row.stage] || row.stage}
                        </span>
                      </Link>
                    </td>
                    <td className="text-right py-2">{row.count}</td>
                    <td className="text-right py-2">{formatCr(row.totalValue || 0)}</td>
                    <td className="text-right py-2">
                      <span className={`${row.avgDays > 30 ? "text-red-600" : row.avgDays > 14 ? "text-amber-600" : "text-muted-foreground"}`}>
                        {row.avgDays}d
                      </span>
                    </td>
                  </tr>
                ))}
                {(!a.pipelineByStage || a.pipelineByStage.length === 0) && (
                  <tr><td colSpan={4} className="py-4 text-center text-muted-foreground text-xs">No pipeline data</td></tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Recent Activities</CardTitle>
            <Link href="/crm/activities">
              <Button variant="ghost" size="sm" className="text-xs">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentActivities.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No activities yet</p>
            ) : (
              <div className="space-y-3">
                {recentActivities.slice(0, 8).map(act => {
                  const Icon = ACTIVITY_ICONS[act.activityType] || StickyNote;
                  return (
                    <div key={act.id} className="flex items-start gap-2 text-sm" data-testid={`recent-activity-${act.id}`}>
                      <Icon className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${ACTIVITY_COLORS[act.activityType] || "text-muted-foreground"}`} />
                      <div className="min-w-0">
                        <div className="font-medium text-xs truncate">{act.subject}</div>
                        <div className="text-xs text-muted-foreground">{act.performedByName} · {formatDistanceToNow(new Date(act.performedAt || act.createdAt || new Date()), { addSuffix: true })}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overdue Follow-ups */}
      <Card>
        <CardHeader className="pb-2 flex flex-row items-center gap-2">
          <CardTitle className="text-base">My Follow-ups Due</CardTitle>
          {overdueCount > 0 && (
            <Badge variant="destructive" className="text-xs">{overdueCount} overdue</Badge>
          )}
        </CardHeader>
        <CardContent>
          {overdueActivities.length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">All follow-ups are up to date!</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground text-xs border-b">
                    <th className="text-left pb-2">Entity</th>
                    <th className="text-left pb-2">Subject</th>
                    <th className="text-left pb-2">Next Action</th>
                    <th className="text-left pb-2">Due Date</th>
                    <th className="text-left pb-2">Type</th>
                    <th className="text-right pb-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueActivities.map(act => {
                    const isOverdue = act.followUpDate && new Date(act.followUpDate) < new Date();
                    return (
                      <tr key={act.id} className="border-b last:border-0" data-testid={`overdue-row-${act.id}`}>
                        <td className="py-2 text-xs">
                          {act.entityType === "ENQUIRY" ? (
                            <Link href={`/enquiries/${act.entityId}/360`}>
                              <Badge variant="outline" className="text-xs cursor-pointer">{act.entityType}</Badge>
                            </Link>
                          ) : act.entityType === "LEAD" ? (
                            <Link href="/crm/leads">
                              <Badge variant="outline" className="text-xs cursor-pointer">{act.entityType}</Badge>
                            </Link>
                          ) : act.entityType === "CUSTOMER" ? (
                            <Link href="/parties">
                              <Badge variant="outline" className="text-xs cursor-pointer">{act.entityType}</Badge>
                            </Link>
                          ) : (
                            <Badge variant="outline" className="text-xs">{act.entityType}</Badge>
                          )}
                        </td>
                        <td className="py-2 text-xs font-medium">{act.subject}</td>
                        <td className="py-2 text-xs text-muted-foreground max-w-[200px] truncate">{act.nextAction || "—"}</td>
                        <td className={`py-2 text-xs font-medium ${isOverdue ? "text-red-600" : ""}`}>
                          {act.followUpDate}
                        </td>
                        <td className="py-2">
                          <Badge variant="secondary" className="text-xs">{act.activityType}</Badge>
                        </td>
                        <td className="py-2 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs"
                            onClick={() => markDoneMutation.mutate(act.id)}
                            disabled={markDoneMutation.isPending}
                            data-testid={`button-done-${act.id}`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            Done
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
