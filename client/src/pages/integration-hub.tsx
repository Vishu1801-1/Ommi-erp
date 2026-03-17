import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Network,
  Server,
  MessageSquare,
  Send,
  Plus,
  Trash2,
  Edit,
  RefreshCw,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  ArrowRightLeft,
  Filter,
  Eye,
  ChevronDown,
  Copy,
  Wrench,
  HardDrive,
  ClipboardList,
  Search,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow, format } from "date-fns";
import type { ConnectedApp, IntegrationMessage } from "@shared/schema";

interface MessageStats {
  today: number;
  pending: number;
  failed: number;
  total: number;
}

const APP_TYPES = [
  "MACHINING",
  "TOOL_ROOM",
  "CUTTING",
  "FORGING",
  "HEAT_TREATMENT",
  "SHOTBLASTING",
  "SURFACE_FINISHING",
  "PACKING",
] as const;

const MESSAGE_CATEGORIES = [
  "INSTRUCTION",
  "STATUS_UPDATE",
  "DATA_SYNC",
  "ALERT",
  "QUERY",
  "RESPONSE",
] as const;

const PRIORITIES = ["URGENT", "HIGH", "NORMAL", "LOW"] as const;

const MESSAGE_TYPES = [
  "DIE_MACHINING_REQUEST",
  "MACHINING_COMPLETE",
  "WORK_ORDER_SYNC",
  "PRODUCT_SYNC",
  "DIE_LIFE_UPDATE",
  "TRIAL_REQUEST",
  "TRIAL_RESULT",
  "CUTTING_INSTRUCTION",
  "FORGING_INSTRUCTION",
  "STATUS_UPDATE",
  "HEARTBEAT",
  "ALERT",
  "DATA_SYNC",
] as const;

const MESSAGE_STATUSES = [
  "PENDING",
  "SENT",
  "DELIVERED",
  "ACKNOWLEDGED",
  "PROCESSED",
  "FAILED",
] as const;

function generateApiKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let key = "ik_";
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

function getAppStatusBadge(status: string | null) {
  switch (status) {
    case "ACTIVE":
      return <Badge data-testid={`badge-status-${status}`}>Active</Badge>;
    case "REGISTERED":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`badge-status-${status}`}>Registered</Badge>;
    case "INACTIVE":
      return <Badge variant="secondary" data-testid={`badge-status-${status}`}>Inactive</Badge>;
    case "ERROR":
      return <Badge variant="destructive" data-testid={`badge-status-${status}`}>Error</Badge>;
    default:
      return <Badge variant="secondary" data-testid={`badge-status-${status}`}>{status}</Badge>;
  }
}

function getHealthDot(health: string | null) {
  const colors: Record<string, string> = {
    HEALTHY: "bg-green-500",
    DEGRADED: "bg-yellow-500",
    UNREACHABLE: "bg-red-500",
    UNKNOWN: "bg-muted-foreground/50",
  };
  const cls = colors[health || "UNKNOWN"] || "bg-muted-foreground/50";
  return (
    <span className="flex items-center gap-1.5" data-testid={`health-${health}`}>
      <span className={`inline-block w-2 h-2 rounded-full ${cls}`} />
      <span className="text-xs text-muted-foreground">{health || "UNKNOWN"}</span>
    </span>
  );
}

function getMessageStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`badge-msg-status-${status}`}>Pending</Badge>;
    case "SENT":
      return <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`badge-msg-status-${status}`}>Sent</Badge>;
    case "DELIVERED":
      return <Badge data-testid={`badge-msg-status-${status}`}>Delivered</Badge>;
    case "ACKNOWLEDGED":
      return <Badge variant="secondary" className="bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400" data-testid={`badge-msg-status-${status}`}>Acknowledged</Badge>;
    case "PROCESSED":
      return <Badge variant="secondary" data-testid={`badge-msg-status-${status}`}>Processed</Badge>;
    case "FAILED":
      return <Badge variant="destructive" data-testid={`badge-msg-status-${status}`}>Failed</Badge>;
    default:
      return <Badge variant="secondary" data-testid={`badge-msg-status-${status}`}>{status}</Badge>;
  }
}

function getPriorityIndicator(priority: string | null) {
  switch (priority) {
    case "URGENT":
      return <span className="text-red-600 dark:text-red-400 font-semibold text-xs">URGENT</span>;
    case "HIGH":
      return <span className="text-orange-600 dark:text-orange-400 font-medium text-xs">HIGH</span>;
    case "NORMAL":
      return <span className="text-muted-foreground text-xs">NORMAL</span>;
    case "LOW":
      return <span className="text-muted-foreground/60 text-xs">LOW</span>;
    default:
      return <span className="text-muted-foreground text-xs">{priority}</span>;
  }
}

const emptyAppForm = {
  appCode: "",
  appName: "",
  appType: "MACHINING" as string,
  baseUrl: "",
  apiKey: "",
  description: "",
  capabilities: "",
};

const emptySendForm = {
  targetAppCode: "",
  messageType: "STATUS_UPDATE" as string,
  category: "INSTRUCTION" as string,
  priority: "NORMAL" as string,
  subject: "",
  payload: "{}",
  referenceType: "",
  referenceId: "",
};

export default function IntegrationHub() {
  const { toast } = useToast();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<ConnectedApp | null>(null);
  const [appForm, setAppForm] = useState(emptyAppForm);
  const [isSendOpen, setIsSendOpen] = useState(false);
  const [sendForm, setSendForm] = useState(emptySendForm);
  const [selectedMessage, setSelectedMessage] = useState<IntegrationMessage | null>(null);
  const [isPayloadSheetOpen, setIsPayloadSheetOpen] = useState(false);

  const [filterSource, setFilterSource] = useState("ALL");
  const [filterTarget, setFilterTarget] = useState("ALL");
  const [filterMsgType, setFilterMsgType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const { data: apps = [], isLoading: appsLoading } = useQuery<ConnectedApp[]>({
    queryKey: ["/api/integration/apps"],
  });

  const messageParams = new URLSearchParams();
  if (filterSource !== "ALL") messageParams.set("sourceAppCode", filterSource);
  if (filterTarget !== "ALL") messageParams.set("targetAppCode", filterTarget);
  if (filterMsgType !== "ALL") messageParams.set("messageType", filterMsgType);
  if (filterStatus !== "ALL") messageParams.set("status", filterStatus);
  if (filterCategory !== "ALL") messageParams.set("category", filterCategory);
  messageParams.set("limit", "100");

  const { data: messages = [], isLoading: messagesLoading } = useQuery<IntegrationMessage[]>({
    queryKey: ["/api/integration/messages", filterSource, filterTarget, filterMsgType, filterStatus, filterCategory],
    queryFn: async () => {
      const res = await fetch(`/api/integration/messages?${messageParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
  });

  const { data: stats } = useQuery<MessageStats>({
    queryKey: ["/api/integration/messages/stats"],
  });

  const machiningApp = apps.find((a) => a.appType === "MACHINING");

  const { data: machiningStats, isLoading: machiningStatsLoading } = useQuery<{ toApp: number; fromApp: number; pending: number }>({
    queryKey: ["/api/integration/messages/stats", machiningApp?.appCode],
    queryFn: async () => {
      const res = await fetch(`/api/integration/messages/stats/${machiningApp!.appCode}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch machining stats");
      return res.json();
    },
    enabled: !!machiningApp,
  });

  const createAppMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/integration/apps", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/apps"] });
      setIsRegisterOpen(false);
      setAppForm(emptyAppForm);
      toast({ title: "App registered", description: "The department app has been registered successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Registration failed", description: error.message, variant: "destructive" });
    },
  });

  const updateAppMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/integration/apps/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/apps"] });
      setIsEditOpen(false);
      setEditingApp(null);
      setAppForm(emptyAppForm);
      toast({ title: "App updated", description: "The department app has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteAppMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/integration/apps/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/apps"] });
      toast({ title: "App deleted", description: "The department app has been removed." });
    },
    onError: (error: Error) => {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/integration/send", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats"] });
      if (machiningApp) queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats", machiningApp.appCode] });
      setIsSendOpen(false);
      setSendForm(emptySendForm);
      toast({ title: "Message sent", description: "The message has been queued for delivery." });
    },
    onError: (error: Error) => {
      toast({ title: "Send failed", description: error.message, variant: "destructive" });
    },
  });

  const sendTestMutation = useMutation({
    mutationFn: (appCode: string) =>
      apiRequest("POST", "/api/integration/send", {
        targetAppCode: appCode,
        messageType: "HEARTBEAT",
        category: "STATUS_UPDATE",
        priority: "LOW",
        subject: `Test message to ${appCode}`,
        payload: { test: true, timestamp: new Date().toISOString() },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats"] });
      if (machiningApp) queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats", machiningApp.appCode] });
      toast({ title: "Test message sent" });
    },
    onError: (error: Error) => {
      toast({ title: "Test failed", description: error.message, variant: "destructive" });
    },
  });

  const seedMachiningMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/integration/seed-machining"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integration/apps"] });
      toast({ title: "Machining app seeded", description: "The Machine Shop app has been registered successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Seed failed", description: error.message, variant: "destructive" });
    },
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const capsArray = appForm.capabilities
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    createAppMutation.mutate({
      appCode: appForm.appCode,
      appName: appForm.appName,
      appType: appForm.appType,
      baseUrl: appForm.baseUrl,
      apiKey: appForm.apiKey,
      description: appForm.description || null,
      capabilities: capsArray.length > 0 ? capsArray : null,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;
    const capsArray = appForm.capabilities
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    updateAppMutation.mutate({
      id: editingApp.id,
      data: {
        appName: appForm.appName,
        appType: appForm.appType,
        baseUrl: appForm.baseUrl,
        apiKey: appForm.apiKey,
        description: appForm.description || null,
        capabilities: capsArray.length > 0 ? capsArray : null,
      },
    });
  };

  const openEdit = (app: ConnectedApp) => {
    setEditingApp(app);
    setAppForm({
      appCode: app.appCode,
      appName: app.appName,
      appType: app.appType,
      baseUrl: app.baseUrl,
      apiKey: app.apiKey,
      description: app.description || "",
      capabilities: (app.capabilities || []).join(", "),
    });
    setIsEditOpen(true);
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let parsedPayload: any = {};
    try {
      parsedPayload = JSON.parse(sendForm.payload);
    } catch {
      toast({ title: "Invalid JSON", description: "Payload must be valid JSON.", variant: "destructive" });
      return;
    }
    sendMessageMutation.mutate({
      targetAppCode: sendForm.targetAppCode,
      messageType: sendForm.messageType,
      category: sendForm.category,
      priority: sendForm.priority,
      subject: sendForm.subject,
      payload: parsedPayload,
      referenceType: sendForm.referenceType || null,
      referenceId: sendForm.referenceId || null,
    });
  };

  const activeApps = apps.filter((a) => a.status === "ACTIVE").length;
  const systemHealth = apps.length === 0
    ? "UNKNOWN"
    : apps.some((a) => a.healthStatus === "UNREACHABLE" || a.status === "ERROR")
      ? "DEGRADED"
      : "HEALTHY";

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/integration/apps"] });
    queryClient.invalidateQueries({ queryKey: ["/api/integration/messages"] });
    queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats"] });
    if (machiningApp) queryClient.invalidateQueries({ queryKey: ["/api/integration/messages/stats", machiningApp.appCode] });
  };

  const uniqueAppCodes = Array.from(new Set(apps.map((a) => a.appCode)));

  if (appsLoading) {
    return (
      <div className="p-6 max-w-[1440px] space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i}><CardContent className="p-5"><div className="h-16 bg-muted rounded" /></CardContent></Card>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="p-5"><div className="h-40 bg-muted rounded" /></CardContent></Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1440px] space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Integration Hub</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage department app connections and inter-system messaging
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="icon" onClick={handleRefresh} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={() => { setAppForm(emptyAppForm); setIsRegisterOpen(true); }} data-testid="button-register-app">
            <Plus className="w-4 h-4 mr-2" />
            Register New App
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card data-testid="card-kpi-connected">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Connected Apps</span>
              <Server className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-connected">{apps.length}</p>
            <p className="text-xs text-muted-foreground mt-1">{activeApps} active</p>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-messages-today">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Messages Today</span>
              <MessageSquare className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-messages-today">{stats?.today ?? 0}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-pending">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Pending</span>
              <Clock className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-pending">{stats?.pending ?? 0}</p>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-failed">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Failed</span>
              <AlertTriangle className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className={`text-2xl font-bold tracking-tight ${(stats?.failed ?? 0) > 0 ? "text-red-600 dark:text-red-400" : ""}`} data-testid="text-kpi-failed">
              {stats?.failed ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-health">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">System Health</span>
              <Activity className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${systemHealth === "HEALTHY" ? "bg-green-500" : systemHealth === "DEGRADED" ? "bg-yellow-500" : "bg-muted-foreground/50"}`} />
              <p className={`text-lg font-bold tracking-tight ${systemHealth === "HEALTHY" ? "text-green-700 dark:text-green-400" : systemHealth === "DEGRADED" ? "text-yellow-700 dark:text-yellow-400" : "text-muted-foreground"}`} data-testid="text-kpi-health">
                {systemHealth}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4" data-testid="text-section-apps">Connected Apps</h2>
        {apps.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Network className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground">No apps registered yet</p>
              <p className="text-sm text-muted-foreground mt-1">Register a department app to get started</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {apps.map((app) => (
              <Card key={app.id} data-testid={`card-app-${app.appCode}`}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base font-semibold truncate">{app.appName}</CardTitle>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">{app.appCode}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {getAppStatusBadge(app.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{app.appType}</Badge>
                    {getHealthDot(app.healthStatus)}
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-xs min-w-[60px]">URL:</span>
                      <span className="text-xs font-mono truncate" data-testid={`text-url-${app.appCode}`}>{app.baseUrl}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground text-xs min-w-[60px]">Heartbeat:</span>
                      <span className="text-xs" data-testid={`text-heartbeat-${app.appCode}`}>
                        {app.lastHeartbeat ? formatDistanceToNow(new Date(app.lastHeartbeat), { addSuffix: true }) : "Never"}
                      </span>
                    </div>
                    {app.version && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-xs min-w-[60px]">Version:</span>
                        <span className="text-xs" data-testid={`text-version-${app.appCode}`}>{app.version}</span>
                      </div>
                    )}
                  </div>
                  {app.capabilities && app.capabilities.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {app.capabilities.map((cap: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-[10px]" data-testid={`badge-cap-${app.appCode}-${i}`}>
                          {cap}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-1 pt-2 border-t">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(app)} data-testid={`button-edit-${app.appCode}`}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (confirm(`Delete app "${app.appName}"?`)) {
                          deleteAppMutation.mutate(app.id);
                        }
                      }}
                      data-testid={`button-delete-${app.appCode}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => sendTestMutation.mutate(app.appCode)}
                      disabled={sendTestMutation.isPending}
                      data-testid={`button-test-${app.appCode}`}
                    >
                      <Zap className="w-3.5 h-3.5 mr-1" />
                      Test
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {machiningApp ? (
        <Card data-testid="card-machining-quick-actions">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold" data-testid="text-machining-actions-title">Machining Quick Actions</CardTitle>
            <p className="text-xs text-muted-foreground">Quick message templates for the Machine Shop</p>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => sendMessageMutation.mutate({
                  targetAppCode: machiningApp.appCode,
                  messageType: "DIE_MACHINING_REQUEST",
                  category: "INSTRUCTION",
                  priority: "HIGH",
                  subject: "Die Machining Request",
                  payload: {},
                })}
                disabled={sendMessageMutation.isPending}
                data-testid="button-quick-die-machining"
              >
                <Wrench className="w-4 h-4 mr-2" />
                Request Die Machining
              </Button>
              <Button
                variant="outline"
                onClick={() => sendMessageMutation.mutate({
                  targetAppCode: machiningApp.appCode,
                  messageType: "STATUS_UPDATE",
                  category: "QUERY",
                  priority: "NORMAL",
                  subject: "Job Status Request",
                  payload: {},
                })}
                disabled={sendMessageMutation.isPending}
                data-testid="button-quick-job-status"
              >
                <Search className="w-4 h-4 mr-2" />
                Request Job Status
              </Button>
              <Button
                variant="outline"
                onClick={() => sendMessageMutation.mutate({
                  targetAppCode: machiningApp.appCode,
                  messageType: "WORK_ORDER_SYNC",
                  category: "DATA_SYNC",
                  priority: "NORMAL",
                  subject: "Work Order Sync",
                  payload: {},
                })}
                disabled={sendMessageMutation.isPending}
                data-testid="button-quick-work-order"
              >
                <ClipboardList className="w-4 h-4 mr-2" />
                Send Work Order
              </Button>
              <Button
                variant="outline"
                onClick={() => sendMessageMutation.mutate({
                  targetAppCode: machiningApp.appCode,
                  messageType: "DIE_LIFE_UPDATE",
                  category: "ALERT",
                  priority: "HIGH",
                  subject: "Tool Condition Report",
                  payload: {},
                })}
                disabled={sendMessageMutation.isPending}
                data-testid="button-quick-tool-condition"
              >
                <HardDrive className="w-4 h-4 mr-2" />
                Report Tool Condition
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card data-testid="card-seed-machining">
          <CardContent className="p-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium">Machine Shop not registered</p>
              <p className="text-xs text-muted-foreground">Seed the Machining app to enable quick actions</p>
            </div>
            <Button
              variant="outline"
              onClick={() => seedMachiningMutation.mutate()}
              disabled={seedMachiningMutation.isPending}
              data-testid="button-seed-machining"
            >
              <Plus className="w-4 h-4 mr-2" />
              Seed Machining App
            </Button>
          </CardContent>
        </Card>
      )}

      {machiningApp && (
        <Card data-testid="card-machining-dashboard">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold" data-testid="text-machining-dashboard-title">Machining Connection Dashboard</CardTitle>
              {(() => {
                const pendingAlerts = messages.filter((m) => m.messageType === "ALERT" && (m.targetAppCode === machiningApp.appCode || m.sourceAppCode === machiningApp.appCode || (m.payload as any)?.source === "MACHINING" || (m.payload as any)?.targetApp === "MACHINING") && m.status === "PENDING");
                return pendingAlerts.length > 0 ? (
                  <Badge variant="destructive" data-testid="badge-pending-alerts-count">{pendingAlerts.length}</Badge>
                ) : null;
              })()}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap" data-testid="machining-connection-status">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block w-2.5 h-2.5 rounded-full ${
                    machiningApp.status === "ACTIVE" ? "bg-green-500" : machiningApp.status === "ERROR" ? "bg-red-500" : "bg-yellow-500"
                  }`}
                  data-testid="indicator-machining-connection"
                />
                <span className="text-sm font-medium" data-testid="text-machining-connection-status">
                  {machiningApp.status === "ACTIVE" ? "Connected" : machiningApp.status === "ERROR" ? "Error" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center gap-4 flex-wrap">
                {machiningApp.lastHeartbeat && (
                  <span className="text-xs text-muted-foreground" data-testid="text-machining-last-heartbeat">
                    Last heartbeat: {formatDistanceToNow(new Date(machiningApp.lastHeartbeat), { addSuffix: true })}
                  </span>
                )}
                {machiningApp.version && (
                  <span className="text-xs text-muted-foreground" data-testid="text-machining-app-version">
                    v{machiningApp.version}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3" data-testid="machining-message-stats">
              <div className="rounded-md border p-3 text-center" data-testid="stat-to-machining">
                <p className="text-xs text-muted-foreground">To Machining</p>
                {machiningStatsLoading ? (
                  <Skeleton className="h-6 w-10 mx-auto mt-1" />
                ) : (
                  <p className="text-lg font-semibold" data-testid="text-stat-to-machining">{machiningStats?.toApp ?? 0}</p>
                )}
              </div>
              <div className="rounded-md border p-3 text-center" data-testid="stat-from-machining">
                <p className="text-xs text-muted-foreground">From Machining</p>
                {machiningStatsLoading ? (
                  <Skeleton className="h-6 w-10 mx-auto mt-1" />
                ) : (
                  <p className="text-lg font-semibold" data-testid="text-stat-from-machining">{machiningStats?.fromApp ?? 0}</p>
                )}
              </div>
              <div className="rounded-md border p-3 text-center" data-testid="stat-pending-machining">
                <p className="text-xs text-muted-foreground">Pending</p>
                {machiningStatsLoading ? (
                  <Skeleton className="h-6 w-10 mx-auto mt-1" />
                ) : (
                  <p className="text-lg font-semibold" data-testid="text-stat-pending-machining">{machiningStats?.pending ?? 0}</p>
                )}
              </div>
            </div>

            <div data-testid="machining-recent-messages">
              <p className="text-sm font-medium mb-2">Recent Messages</p>
              {(() => {
                const machiningMessages = messages
                  .filter((m) => m.sourceAppCode === machiningApp.appCode || m.targetAppCode === machiningApp.appCode)
                  .slice(0, 5);
                if (machiningMessages.length === 0) {
                  return <p className="text-xs text-muted-foreground" data-testid="text-no-machining-messages">No messages yet</p>;
                }
                return (
                  <div className="space-y-2">
                    {machiningMessages.map((msg) => {
                      const isToMachining = msg.targetAppCode === machiningApp.appCode;
                      return (
                        <div key={msg.id} className="flex items-center gap-2 text-sm" data-testid={`machining-message-${msg.id}`}>
                          {isToMachining ? (
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" data-testid={`icon-direction-to-${msg.id}`} />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0 rotate-180" data-testid={`icon-direction-from-${msg.id}`} />
                          )}
                          <Badge variant="secondary" className="text-xs flex-shrink-0" data-testid={`badge-msg-type-${msg.id}`}>
                            {msg.messageType}
                          </Badge>
                          <span className="truncate text-muted-foreground flex-1 min-w-0" data-testid={`text-msg-subject-${msg.id}`}>
                            {msg.subject || "No subject"}
                          </span>
                          {getMessageStatusBadge(msg.status)}
                          {msg.createdAt && (
                            <span className="text-xs text-muted-foreground flex-shrink-0 whitespace-nowrap" data-testid={`text-msg-time-${msg.id}`}>
                              {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div data-testid="product-sync-activity" className="border-t pt-4">
              <p className="text-sm font-medium mb-3">Product Sync Activity</p>
              <div className="grid grid-cols-2 gap-3" data-testid="sync-activity-stats">
                <div className="rounded-md border p-3 text-center" data-testid="stat-product-syncs">
                  <p className="text-xs text-muted-foreground">Product Syncs</p>
                  {(() => {
                    const syncCount = messages.filter((m) => m.messageType === "PRODUCT_SYNC" && (m.sourceAppCode === machiningApp.appCode || m.targetAppCode === machiningApp.appCode)).length;
                    return <p className="text-lg font-semibold mt-1" data-testid="text-product-sync-count">{syncCount}</p>;
                  })()}
                </div>
                <div className="rounded-md border p-3 text-center" data-testid="stat-sync-alerts">
                  <p className="text-xs text-muted-foreground">Sync Alerts</p>
                  {(() => {
                    const alertCount = messages.filter((m) => m.messageType === "ALERT" && (m.targetAppCode === machiningApp.appCode || m.sourceAppCode === machiningApp.appCode || (m.payload as any)?.source === "MACHINING" || (m.payload as any)?.targetApp === "MACHINING")).length;
                    return <p className={`text-lg font-semibold mt-1 ${alertCount > 0 ? "text-orange-600 dark:text-orange-500" : ""}`} data-testid="text-sync-alert-count">{alertCount}</p>;
                  })()}
                </div>
              </div>
            </div>

            <div data-testid="recent-alerts-list" className="border-t pt-4">
              {(() => {
                const recentAlerts = messages
                  .filter((m) => m.messageType === "ALERT" && (m.targetAppCode === machiningApp.appCode || m.sourceAppCode === machiningApp.appCode || (m.payload as any)?.source === "MACHINING" || (m.payload as any)?.targetApp === "MACHINING"))
                  .slice(0, 3);
                
                if (recentAlerts.length === 0) {
                  return null;
                }

                return (
                  <>
                    <p className="text-sm font-medium mb-2">Recent Alerts</p>
                    <div className="space-y-2" data-testid="alerts-list">
                      {recentAlerts.map((alert) => (
                        <div key={alert.id} className="flex items-start gap-2 text-sm p-2 rounded-md bg-muted/30" data-testid={`alert-item-${alert.id}`}>
                          <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-500 flex-shrink-0 mt-0.5" data-testid={`icon-alert-${alert.id}`} />
                          <div className="flex-1 min-w-0">
                            <p className="truncate" data-testid={`text-alert-subject-${alert.id}`}>
                              {alert.subject ? alert.subject.substring(0, 60) : "Alert"}
                              {alert.subject && alert.subject.length > 60 ? "..." : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {alert.createdAt && (
                              <span className="text-xs text-muted-foreground whitespace-nowrap" data-testid={`text-alert-time-${alert.id}`}>
                                {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                              </span>
                            )}
                            {getMessageStatusBadge(alert.status)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </CardContent>
        </Card>
      )}

      <Collapsible defaultOpen={false}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="text-base font-semibold">Send Message</CardTitle>
              <p className="text-xs text-muted-foreground">Manually send a message from ERP to a department app</p>
            </div>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" data-testid="button-toggle-send">
                <ChevronDown className="w-4 h-4" />
              </Button>
            </CollapsibleTrigger>
          </CardHeader>
          <CollapsibleContent>
            <CardContent>
              <form onSubmit={handleSendSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Target App</Label>
                    <Select value={sendForm.targetAppCode} onValueChange={(v) => setSendForm({ ...sendForm, targetAppCode: v })}>
                      <SelectTrigger data-testid="select-send-target"><SelectValue placeholder="Select app" /></SelectTrigger>
                      <SelectContent>
                        {apps.map((a) => (
                          <SelectItem key={a.appCode} value={a.appCode}>{a.appName} ({a.appCode})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Message Type</Label>
                    <Select value={sendForm.messageType} onValueChange={(v) => setSendForm({ ...sendForm, messageType: v })}>
                      <SelectTrigger data-testid="select-send-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MESSAGE_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={sendForm.category} onValueChange={(v) => setSendForm({ ...sendForm, category: v })}>
                      <SelectTrigger data-testid="select-send-category"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MESSAGE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={sendForm.priority} onValueChange={(v) => setSendForm({ ...sendForm, priority: v })}>
                      <SelectTrigger data-testid="select-send-priority"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {PRIORITIES.map((p) => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Subject</Label>
                    <Input
                      value={sendForm.subject}
                      onChange={(e) => setSendForm({ ...sendForm, subject: e.target.value })}
                      placeholder="Brief description of the message"
                      required
                      data-testid="input-send-subject"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Payload (JSON)</Label>
                  <Textarea
                    value={sendForm.payload}
                    onChange={(e) => setSendForm({ ...sendForm, payload: e.target.value })}
                    rows={4}
                    className="font-mono text-sm"
                    data-testid="textarea-send-payload"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Reference Type (optional)</Label>
                    <Input
                      value={sendForm.referenceType}
                      onChange={(e) => setSendForm({ ...sendForm, referenceType: e.target.value })}
                      placeholder="e.g. WORK_ORDER, DIE, PRODUCT"
                      data-testid="input-send-ref-type"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reference ID (optional)</Label>
                    <Input
                      value={sendForm.referenceId}
                      onChange={(e) => setSendForm({ ...sendForm, referenceId: e.target.value })}
                      placeholder="ID of related entity"
                      data-testid="input-send-ref-id"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={sendMessageMutation.isPending || !sendForm.targetAppCode || !sendForm.subject} data-testid="button-send-message">
                    <Send className="w-4 h-4 mr-2" />
                    {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="text-base font-semibold">Message Log</CardTitle>
              <p className="text-xs text-muted-foreground">Integration messages between ERP and department apps</p>
            </div>
            <div className="flex items-center gap-1">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Filters:</span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-3">
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-36" data-testid="select-filter-source"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Sources</SelectItem>
                <SelectItem value="ERP">ERP</SelectItem>
                {uniqueAppCodes.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterTarget} onValueChange={setFilterTarget}>
              <SelectTrigger className="w-36" data-testid="select-filter-target"><SelectValue placeholder="Target" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Targets</SelectItem>
                <SelectItem value="ERP">ERP</SelectItem>
                {uniqueAppCodes.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterMsgType} onValueChange={setFilterMsgType}>
              <SelectTrigger className="w-44" data-testid="select-filter-msg-type"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                {MESSAGE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-36" data-testid="select-filter-status"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                {MESSAGE_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-36" data-testid="select-filter-category"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                {MESSAGE_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {messagesLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No messages found</p>
              <p className="text-sm">Adjust your filters or send a new message</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Direction</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-[50px]">View</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages.map((msg) => (
                    <TableRow key={msg.id} data-testid={`row-msg-${msg.id}`}>
                      <TableCell className="font-mono text-xs">{msg.messageCode}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-xs">
                          <span className="font-medium">{msg.sourceAppCode || "ERP"}</span>
                          <ArrowRight className="w-3 h-3 text-muted-foreground" />
                          <span className="font-medium">{msg.targetAppCode || "ERP"}</span>
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px]">{msg.messageType}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px]">{msg.category}</Badge>
                      </TableCell>
                      <TableCell>{getPriorityIndicator(msg.priority)}</TableCell>
                      <TableCell>
                        <span className="text-sm truncate block max-w-[200px]" title={msg.subject}>{msg.subject}</span>
                      </TableCell>
                      <TableCell>{getMessageStatusBadge(msg.status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {msg.createdAt ? format(new Date(msg.createdAt), "dd MMM HH:mm") : "-"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => { setSelectedMessage(msg); setIsPayloadSheetOpen(true); }}
                          data-testid={`button-view-msg-${msg.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Register New App</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>App Code</Label>
                <Input
                  value={appForm.appCode}
                  onChange={(e) => setAppForm({ ...appForm, appCode: e.target.value.toUpperCase() })}
                  placeholder="MACHINING"
                  required
                  data-testid="input-reg-app-code"
                />
              </div>
              <div className="space-y-2">
                <Label>App Name</Label>
                <Input
                  value={appForm.appName}
                  onChange={(e) => setAppForm({ ...appForm, appName: e.target.value })}
                  placeholder="Machining Dept App"
                  required
                  data-testid="input-reg-app-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>App Type</Label>
              <Select value={appForm.appType} onValueChange={(v) => setAppForm({ ...appForm, appType: v })}>
                <SelectTrigger data-testid="select-reg-app-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {APP_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Base URL</Label>
              <Input
                value={appForm.baseUrl}
                onChange={(e) => setAppForm({ ...appForm, baseUrl: e.target.value })}
                placeholder="http://localhost:3001"
                required
                data-testid="input-reg-base-url"
              />
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={appForm.apiKey}
                  onChange={(e) => setAppForm({ ...appForm, apiKey: e.target.value })}
                  placeholder="Shared secret for authentication"
                  required
                  className="flex-1"
                  data-testid="input-reg-api-key"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAppForm({ ...appForm, apiKey: generateApiKey() })}
                  data-testid="button-generate-key"
                >
                  Auto-generate
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={appForm.description}
                onChange={(e) => setAppForm({ ...appForm, description: e.target.value })}
                placeholder="Brief description of the app"
                rows={2}
                data-testid="textarea-reg-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Capabilities (comma-separated)</Label>
              <Input
                value={appForm.capabilities}
                onChange={(e) => setAppForm({ ...appForm, capabilities: e.target.value })}
                placeholder="DIE_MACHINING_REQUEST, MACHINING_COMPLETE"
                data-testid="input-reg-capabilities"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsRegisterOpen(false)} data-testid="button-cancel-register">
                Cancel
              </Button>
              <Button type="submit" disabled={createAppMutation.isPending} data-testid="button-submit-register">
                {createAppMutation.isPending ? "Registering..." : "Register"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={(open) => { if (!open) { setEditingApp(null); setAppForm(emptyAppForm); } setIsEditOpen(open); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit App: {editingApp?.appCode}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>App Name</Label>
              <Input
                value={appForm.appName}
                onChange={(e) => setAppForm({ ...appForm, appName: e.target.value })}
                required
                data-testid="input-edit-app-name"
              />
            </div>
            <div className="space-y-2">
              <Label>App Type</Label>
              <Select value={appForm.appType} onValueChange={(v) => setAppForm({ ...appForm, appType: v })}>
                <SelectTrigger data-testid="select-edit-app-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {APP_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Base URL</Label>
              <Input
                value={appForm.baseUrl}
                onChange={(e) => setAppForm({ ...appForm, baseUrl: e.target.value })}
                required
                data-testid="input-edit-base-url"
              />
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="flex items-center gap-2">
                <Input
                  value={appForm.apiKey}
                  onChange={(e) => setAppForm({ ...appForm, apiKey: e.target.value })}
                  required
                  className="flex-1"
                  data-testid="input-edit-api-key"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAppForm({ ...appForm, apiKey: generateApiKey() })}
                  data-testid="button-edit-generate-key"
                >
                  Regenerate
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={appForm.description}
                onChange={(e) => setAppForm({ ...appForm, description: e.target.value })}
                rows={2}
                data-testid="textarea-edit-description"
              />
            </div>
            <div className="space-y-2">
              <Label>Capabilities (comma-separated)</Label>
              <Input
                value={appForm.capabilities}
                onChange={(e) => setAppForm({ ...appForm, capabilities: e.target.value })}
                data-testid="input-edit-capabilities"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-cancel-edit">
                Cancel
              </Button>
              <Button type="submit" disabled={updateAppMutation.isPending} data-testid="button-submit-edit">
                {updateAppMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet open={isPayloadSheetOpen} onOpenChange={setIsPayloadSheetOpen}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Message Details</SheetTitle>
          </SheetHeader>
          {selectedMessage && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground text-xs">Code</span>
                  <p className="font-mono font-medium" data-testid="text-detail-code">{selectedMessage.messageCode}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Status</span>
                  <div className="mt-0.5">{getMessageStatusBadge(selectedMessage.status)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Source</span>
                  <p className="font-medium">{selectedMessage.sourceAppCode || "ERP"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Target</span>
                  <p className="font-medium">{selectedMessage.targetAppCode || "ERP"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Type</span>
                  <p>{selectedMessage.messageType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Category</span>
                  <p>{selectedMessage.category}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Priority</span>
                  <div className="mt-0.5">{getPriorityIndicator(selectedMessage.priority)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Created</span>
                  <p className="text-xs">{selectedMessage.createdAt ? format(new Date(selectedMessage.createdAt), "dd MMM yyyy HH:mm:ss") : "-"}</p>
                </div>
                {selectedMessage.referenceType && (
                  <>
                    <div>
                      <span className="text-muted-foreground text-xs">Ref Type</span>
                      <p>{selectedMessage.referenceType}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Ref ID</span>
                      <p className="font-mono text-xs">{selectedMessage.referenceId}</p>
                    </div>
                  </>
                )}
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Subject</span>
                <p className="text-sm font-medium mt-0.5" data-testid="text-detail-subject">{selectedMessage.subject}</p>
              </div>
              {selectedMessage.errorMessage && (
                <div className="rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3">
                  <span className="text-xs font-medium text-red-800 dark:text-red-400">Error</span>
                  <p className="text-sm text-red-700 dark:text-red-300 mt-0.5">{selectedMessage.errorMessage}</p>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-muted-foreground text-xs">Payload</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(selectedMessage.payload, null, 2));
                      toast({ title: "Copied to clipboard" });
                    }}
                    data-testid="button-copy-payload"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </Button>
                </div>
                <pre className="bg-muted rounded-md p-3 text-xs font-mono overflow-auto max-h-[300px]" data-testid="text-detail-payload">
                  {JSON.stringify(selectedMessage.payload, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}