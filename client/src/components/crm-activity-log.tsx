import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Phone,
  Mail,
  MapPin,
  Users,
  MessageSquare,
  StickyNote,
  MonitorPlay,
  Plus,
  CheckCircle2,
  Clock,
  X,
  ChevronDown,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CrmActivity } from "@shared/schema";
import { format, formatDistanceToNow, isPast, parseISO } from "date-fns";

interface CrmActivityLogProps {
  entityType: string;
  entityId: string;
  entityName?: string;
  compact?: boolean;
}

const ACTIVITY_TYPES = [
  { value: "CALL", label: "Phone Call", icon: Phone, color: "bg-blue-100 text-blue-600" },
  { value: "EMAIL", label: "Email", icon: Mail, color: "bg-indigo-100 text-indigo-600" },
  { value: "VISIT", label: "Site Visit", icon: MapPin, color: "bg-green-100 text-green-600" },
  { value: "MEETING", label: "Meeting", icon: Users, color: "bg-violet-100 text-violet-600" },
  { value: "WHATSAPP", label: "WhatsApp", icon: MessageSquare, color: "bg-teal-100 text-teal-600" },
  { value: "NOTE", label: "Note", icon: StickyNote, color: "bg-gray-100 text-gray-600" },
  { value: "DEMO", label: "Demo", icon: MonitorPlay, color: "bg-orange-100 text-orange-600" },
];

const OUTCOME_COLORS: Record<string, string> = {
  POSITIVE: "bg-green-100 text-green-700",
  NEUTRAL: "bg-gray-100 text-gray-700",
  NEGATIVE: "bg-red-100 text-red-700",
  NO_ANSWER: "bg-amber-100 text-amber-700",
};

function timeAgo(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return "";
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return "";
  }
}

export function CrmActivityLog({ entityType, entityId, entityName, compact }: CrmActivityLogProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    activityType: "CALL",
    subject: "",
    description: "",
    outcome: "POSITIVE",
    nextAction: "",
    followUpDate: "",
    durationMinutes: "",
    location: "",
  });

  const { data: activities = [], isLoading } = useQuery<CrmActivity[]>({
    queryKey: ["/api/crm-activities", entityType, entityId],
    queryFn: async () => {
      const res = await fetch(`/api/crm-activities?entityType=${entityType}&entityId=${entityId}`);
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/crm-activities", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crm-activities", entityType, entityId] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-activities"] });
      setShowForm(false);
      setForm({ activityType: "CALL", subject: "", description: "", outcome: "POSITIVE", nextAction: "", followUpDate: "", durationMinutes: "", location: "" });
    },
  });

  const markDoneMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/crm-activities/${id}`, { followUpDone: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crm-activities", entityType, entityId] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-activities"] });
    },
  });

  const selectedType = ACTIVITY_TYPES.find(t => t.value === form.activityType);
  const showOutcome = form.activityType !== "NOTE";
  const showDuration = ["CALL", "MEETING", "VISIT"].includes(form.activityType);
  const showLocation = ["VISIT", "MEETING"].includes(form.activityType);

  function handleSubmit() {
    if (!form.subject && form.activityType !== "NOTE") return;
    createMutation.mutate({
      entityType,
      entityId,
      activityType: form.activityType,
      subject: form.subject || form.activityType,
      description: form.description || null,
      outcome: showOutcome ? form.outcome : null,
      nextAction: form.nextAction || null,
      followUpDate: form.followUpDate || null,
      durationMinutes: form.durationMinutes ? parseInt(form.durationMinutes) : null,
      location: form.location || null,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {activities.length} {activities.length === 1 ? "activity" : "activities"}
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowForm(!showForm)}
          data-testid="button-log-activity"
        >
          {showForm ? <X className="h-4 w-4 mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
          {showForm ? "Cancel" : "Log Activity"}
        </Button>
      </div>

      {showForm && (
        <Card className="border-dashed">
          <CardContent className="pt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Activity Type</Label>
                <Select value={form.activityType} onValueChange={v => setForm(f => ({ ...f, activityType: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-activity-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        <span className="flex items-center gap-2">
                          <t.icon className="h-3 w-3" />
                          {t.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {showOutcome && (
                <div>
                  <Label className="text-xs">Outcome</Label>
                  <Select value={form.outcome} onValueChange={v => setForm(f => ({ ...f, outcome: v }))}>
                    <SelectTrigger className="mt-1" data-testid="select-outcome">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="POSITIVE">Positive</SelectItem>
                      <SelectItem value="NEUTRAL">Neutral</SelectItem>
                      <SelectItem value="NEGATIVE">Negative</SelectItem>
                      <SelectItem value="NO_ANSWER">No Answer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div>
              <Label className="text-xs">Subject</Label>
              <Input
                className="mt-1"
                placeholder={`${selectedType?.label} with ${entityName || "contact"}...`}
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                data-testid="input-activity-subject"
              />
            </div>

            <div>
              <Label className="text-xs">Description / Notes</Label>
              <Textarea
                className="mt-1 min-h-[60px]"
                placeholder="What was discussed?"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                data-testid="textarea-activity-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {showDuration && (
                <div>
                  <Label className="text-xs">Duration (minutes)</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    placeholder="30"
                    value={form.durationMinutes}
                    onChange={e => setForm(f => ({ ...f, durationMinutes: e.target.value }))}
                    data-testid="input-activity-duration"
                  />
                </div>
              )}
              {showLocation && (
                <div>
                  <Label className="text-xs">Location</Label>
                  <Input
                    className="mt-1"
                    placeholder="Office / factory / video call"
                    value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    data-testid="input-activity-location"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Next Action</Label>
                <Input
                  className="mt-1"
                  placeholder="What to do next..."
                  value={form.nextAction}
                  onChange={e => setForm(f => ({ ...f, nextAction: e.target.value }))}
                  data-testid="input-activity-next-action"
                />
              </div>
              <div>
                <Label className="text-xs">Follow-up Date</Label>
                <Input
                  className="mt-1"
                  type="date"
                  value={form.followUpDate}
                  onChange={e => setForm(f => ({ ...f, followUpDate: e.target.value }))}
                  data-testid="input-activity-followup-date"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                data-testid="button-submit-activity"
              >
                {createMutation.isPending ? "Saving..." : "Log Activity"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-sm text-muted-foreground py-4 text-center">Loading activities...</div>
      ) : activities.length === 0 ? (
        <div className="text-sm text-muted-foreground py-8 text-center">
          No activities logged yet. Log the first one above.
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map(activity => {
            const typeConfig = ACTIVITY_TYPES.find(t => t.value === activity.activityType) || ACTIVITY_TYPES[5];
            const IconComp = typeConfig.icon;
            const followUpPast = activity.followUpDate && !activity.followUpDone && isPast(parseISO(activity.followUpDate));

            return (
              <div key={activity.id} className="flex gap-3" data-testid={`activity-item-${activity.id}`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${typeConfig.color}`}>
                  <IconComp className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <span className="font-medium text-sm">{activity.subject}</span>
                      {activity.outcome && (
                        <Badge className={`ml-2 text-xs ${OUTCOME_COLORS[activity.outcome] || ""}`} variant="secondary">
                          {activity.outcome.replace("_", " ")}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {timeAgo(activity.performedAt)}
                    </span>
                  </div>

                  {activity.description && (
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{activity.description}</p>
                  )}

                  {activity.location && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" /> {activity.location}
                    </span>
                  )}

                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-xs text-muted-foreground">
                      {activity.performedByName}
                      {activity.durationMinutes ? ` · ${activity.durationMinutes} min` : ""}
                    </span>

                    {activity.followUpDate && (
                      <span className={`text-xs flex items-center gap-1 ${followUpPast ? "text-red-600 font-medium" : "text-muted-foreground"}`}>
                        <Clock className="h-3 w-3" />
                        Follow-up: {format(parseISO(activity.followUpDate), "dd MMM")}
                        {!activity.followUpDone && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-5 w-5 p-0 ml-1"
                            title="Mark follow-up done"
                            onClick={() => markDoneMutation.mutate(activity.id)}
                            data-testid={`button-mark-done-${activity.id}`}
                          >
                            <CheckCircle2 className={`h-3.5 w-3.5 ${followUpPast ? "text-red-500" : "text-muted-foreground"}`} />
                          </Button>
                        )}
                        {activity.followUpDone && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-500 ml-1" />
                        )}
                      </span>
                    )}
                  </div>

                  {activity.nextAction && (
                    <div className="mt-1 text-xs bg-muted/50 rounded px-2 py-1">
                      <span className="font-medium">Next: </span>{activity.nextAction}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
