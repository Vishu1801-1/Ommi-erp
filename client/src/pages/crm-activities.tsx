import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Phone, Mail, MapPin, Users, MessageSquare, StickyNote, MonitorPlay,
  CheckCircle2, AlertCircle, Download,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CrmActivity } from "@shared/schema";
import { format, formatDistanceToNow, isPast, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const ACTIVITY_ICONS: Record<string, any> = {
  CALL: Phone, EMAIL: Mail, VISIT: MapPin, MEETING: Users,
  WHATSAPP: MessageSquare, NOTE: StickyNote, DEMO: MonitorPlay,
};
const ACTIVITY_COLORS: Record<string, string> = {
  CALL: "bg-blue-100 text-blue-600",
  EMAIL: "bg-indigo-100 text-indigo-600",
  VISIT: "bg-green-100 text-green-600",
  MEETING: "bg-violet-100 text-violet-600",
  WHATSAPP: "bg-teal-100 text-teal-600",
  NOTE: "bg-muted text-muted-foreground",
  DEMO: "bg-orange-100 text-orange-600",
};
const OUTCOME_COLORS: Record<string, string> = {
  POSITIVE: "bg-green-100 text-green-700",
  NEUTRAL: "bg-muted text-muted-foreground",
  NEGATIVE: "bg-red-100 text-red-700",
  NO_ANSWER: "bg-amber-100 text-amber-700",
};
const ENTITY_COLORS: Record<string, string> = {
  LEAD: "bg-blue-100 text-blue-700",
  CUSTOMER: "bg-green-100 text-green-700",
  ENQUIRY: "bg-indigo-100 text-indigo-700",
  QUOTATION: "bg-violet-100 text-violet-700",
  CONTACT: "bg-teal-100 text-teal-700",
};

function exportCsv(activities: CrmActivity[]) {
  const rows = [
    ["Date", "Entity Type", "Entity ID", "Type", "Subject", "Description", "Outcome", "Performed By", "Follow-up Date", "Done"],
    ...activities.map(a => [
      a.performedAt ? format(new Date(a.performedAt), "dd/MM/yyyy HH:mm") : "",
      a.entityType, a.entityId, a.activityType,
      a.subject || "", a.description || "", a.outcome || "",
      a.performedByName || "", a.followUpDate || "",
      a.followUpDone ? "Yes" : "No",
    ]),
  ];
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `crm-activities-${format(new Date(), "yyyy-MM-dd")}.csv`;
  a.click();
}

export default function CrmActivitiesPage() {
  const { toast } = useToast();
  const [filterType, setFilterType] = useState("ALL");
  const [filterEntity, setFilterEntity] = useState("ALL");
  const [filterOutcome, setFilterOutcome] = useState("ALL");
  const [search, setSearch] = useState("");

  const { data: allActivities = [], isLoading } = useQuery<CrmActivity[]>({
    queryKey: ["/api/crm-activities"],
    queryFn: async () => {
      const res = await fetch("/api/crm-activities");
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
      toast({ title: "Follow-up marked as done" });
    },
  });

  const filtered = allActivities.filter(a => {
    if (filterType !== "ALL" && a.activityType !== filterType) return false;
    if (filterEntity !== "ALL" && a.entityType !== filterEntity) return false;
    if (filterOutcome !== "ALL" && a.outcome !== filterOutcome) return false;
    if (search && !a.subject?.toLowerCase().includes(search.toLowerCase()) && !a.performedByName?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function ActivityRow({ activity }: { activity: CrmActivity }) {
    const Icon = ACTIVITY_ICONS[activity.activityType] || StickyNote;
    const isOverdue = activity.followUpDate && !activity.followUpDone && isPast(parseISO(activity.followUpDate));

    return (
      <tr className="border-b last:border-0" data-testid={`activity-row-${activity.id}`}>
        <td className="px-4 py-3">
          <Badge variant="secondary" className={`text-xs ${ENTITY_COLORS[activity.entityType] || ""}`}>
            {activity.entityType}
          </Badge>
        </td>
        <td className="px-4 py-3">
          <div className={`flex items-center gap-1.5 w-7 h-7 rounded-full p-1.5 ${ACTIVITY_COLORS[activity.activityType] || ""}`}>
            <Icon className="h-3.5 w-3.5" />
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="font-medium text-sm">{activity.subject}</div>
          {activity.description && (
            <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{activity.description}</div>
          )}
        </td>
        <td className="px-4 py-3">
          {activity.outcome && (
            <Badge variant="secondary" className={`text-xs ${OUTCOME_COLORS[activity.outcome] || ""}`}>
              {activity.outcome.replace("_", " ")}
            </Badge>
          )}
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground">{activity.performedByName || "—"}</td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          {activity.performedAt
            ? formatDistanceToNow(new Date(activity.performedAt), { addSuffix: true })
            : "—"}
        </td>
        <td className="px-4 py-3">
          {activity.followUpDate && (
            <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? "text-red-600 font-medium" : "text-muted-foreground"}`}>
              {isOverdue && <AlertCircle className="h-3.5 w-3.5" />}
              {format(parseISO(activity.followUpDate), "dd MMM")}
              {!activity.followUpDone && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-5 w-5 p-0"
                  onClick={() => markDoneMutation.mutate(activity.id)}
                  data-testid={`button-done-${activity.id}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </Button>
              )}
              {activity.followUpDone && <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />}
            </div>
          )}
        </td>
      </tr>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM Activities</h1>
          <p className="text-muted-foreground text-sm">All sales interactions and follow-ups</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => exportCsv(filtered)} data-testid="button-export-csv">
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>
      </div>

      <Tabs defaultValue="overdue">
        <TabsList>
          <TabsTrigger value="overdue" data-testid="tab-overdue">
            Overdue Follow-ups
            {overdueActivities.length > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs">{overdueActivities.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">All Activities ({allActivities.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="overdue" className="mt-4">
          {overdueActivities.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-3" />
                <p className="font-medium text-green-700">All follow-ups are up to date!</p>
                <p className="text-sm text-muted-foreground mt-1">No overdue follow-ups. Great work!</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-xs">
                      <th className="text-left px-4 py-3">Entity</th>
                      <th className="text-left px-4 py-3">Type</th>
                      <th className="text-left px-4 py-3">Subject</th>
                      <th className="text-left px-4 py-3">Outcome</th>
                      <th className="text-left px-4 py-3">Performed By</th>
                      <th className="text-left px-4 py-3">When</th>
                      <th className="text-left px-4 py-3">Follow-up</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueActivities.map(a => <ActivityRow key={a.id} activity={a} />)}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all" className="mt-4 space-y-4">
          {/* Filters */}
          <div className="flex gap-3 flex-wrap">
            <Input
              className="max-w-[240px]"
              placeholder="Search subject or person..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              data-testid="input-search-activities"
            />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px]" data-testid="select-filter-type">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                {["CALL", "EMAIL", "VISIT", "MEETING", "WHATSAPP", "NOTE", "DEMO"].map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterEntity} onValueChange={setFilterEntity}>
              <SelectTrigger className="w-[160px]" data-testid="select-filter-entity">
                <SelectValue placeholder="All Entities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Entities</SelectItem>
                {["LEAD", "CUSTOMER", "ENQUIRY", "QUOTATION"].map(e => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterOutcome} onValueChange={setFilterOutcome}>
              <SelectTrigger className="w-[150px]" data-testid="select-filter-outcome">
                <SelectValue placeholder="All Outcomes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Outcomes</SelectItem>
                {["POSITIVE", "NEUTRAL", "NEGATIVE", "NO_ANSWER"].map(o => (
                  <SelectItem key={o} value={o}>{o.replace("_", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card>
            {isLoading ? (
              <CardContent className="py-8 text-center text-muted-foreground">Loading activities...</CardContent>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-xs">
                      <th className="text-left px-4 py-3">Entity</th>
                      <th className="text-left px-4 py-3">Type</th>
                      <th className="text-left px-4 py-3">Subject</th>
                      <th className="text-left px-4 py-3">Outcome</th>
                      <th className="text-left px-4 py-3">Performed By</th>
                      <th className="text-left px-4 py-3">When</th>
                      <th className="text-left px-4 py-3">Follow-up</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(a => <ActivityRow key={a.id} activity={a} />)}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-muted-foreground">
                          No activities found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
