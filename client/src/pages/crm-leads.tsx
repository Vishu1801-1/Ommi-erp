import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Plus, Search, MoreHorizontal, UserPlus, KanbanSquare, List, ArrowRight,
  ArrowLeft, ChevronRight, ChevronsUpDown, Check, ExternalLink, Building2,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Lead } from "@shared/schema";
import { CrmActivityLog } from "@/components/crm-activity-log";
import { isPast, parseISO, format } from "date-fns";

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CONVERTED", "LOST"];
const STAGE_LABELS: Record<string, string> = {
  NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified",
  PROPOSAL: "Proposal Sent", NEGOTIATION: "Negotiation", CONVERTED: "Converted", LOST: "Lost",
};
const STAGE_COLORS: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-indigo-100 text-indigo-700",
  QUALIFIED: "bg-violet-100 text-violet-700",
  PROPOSAL: "bg-amber-100 text-amber-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  CONVERTED: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
};
const SOURCE_COLORS: Record<string, string> = {
  REFERRAL: "bg-green-100 text-green-700",
  EXHIBITION: "bg-blue-100 text-blue-700",
  COLD_CALL: "bg-orange-100 text-orange-700",
  WEBSITE: "bg-purple-100 text-purple-700",
  LINKEDIN: "bg-indigo-100 text-indigo-700",
  EXISTING_CUSTOMER: "bg-teal-100 text-teal-700",
};

const INDUSTRIES = [
  "Automotive", "Aerospace & Defence", "Oil & Gas", "Industrial Machinery",
  "Agriculture & Tractors", "Construction & Infrastructure", "Mining",
  "Railways", "Power & Energy", "Marine", "General Engineering",
];

function formatSourceLabel(s: string) {
  return s.split("_").map(w => w[0] + w.slice(1).toLowerCase()).join(" ");
}

function formatCurrency(val: string | number | null | undefined) {
  if (!val) return "—";
  const n = parseFloat(String(val));
  if (isNaN(n)) return "—";
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 70 ? "bg-green-500" : score >= 40 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2 min-w-[80px]">
      <Progress value={score} className="h-1.5 w-14" />
      <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full text-white ${color}`}>{score}</span>
    </div>
  );
}

const BLANK_FORM = {
  companyName: "", contactName: "", contactEmail: "", contactPhone: "",
  designation: "", source: "", industryId: "", productsNeeded: "",
  estimatedAnnualValue: "", currency: "INR", assignedToName: "", assignedToUserId: "",
  followUpDate: "", notes: "", stage: "NEW",
};

function ProductCombobox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: products = [] } = useQuery<any[]>({ queryKey: ["/api/products"] });

  const filtered = products.filter(p =>
    !search || p.partName?.toLowerCase().includes(search.toLowerCase()) || p.partNumber?.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 20);

  const selectedNames = value ? value.split(", ").filter(Boolean) : [];

  function toggle(name: string) {
    const set = new Set(selectedNames);
    if (set.has(name)) set.delete(name); else set.add(name);
    onChange([...set].join(", "));
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal" data-testid="combo-products">
          <span className="truncate">{value || "Select products..."}</span>
          <ChevronsUpDown className="h-4 w-4 opacity-50 flex-shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search products..." value={search} onValueChange={setSearch} />
          <CommandList>
            <CommandEmpty>No products found</CommandEmpty>
            <CommandGroup>
              {filtered.map(p => (
                <CommandItem key={p.id} value={p.partName} onSelect={() => toggle(p.partName)}>
                  <Check className={cn("mr-2 h-4 w-4", selectedNames.includes(p.partName) ? "opacity-100" : "opacity-0")} />
                  <div>
                    <div className="font-medium text-sm">{p.partName}</div>
                    <div className="text-xs text-muted-foreground">{p.partNumber}</div>
                  </div>
                </CommandItem>
              ))}
              <CommandItem value={`other:${search}`} onSelect={() => { if (search) { toggle(search); setSearch(""); } }}>
                <Plus className="mr-2 h-4 w-4" />
                Add "{search || "other"}" as free text
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default function CrmLeadsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [view, setView] = useState<"list" | "kanban">(() =>
    (localStorage.getItem("crm-leads-view") as "list" | "kanban") || "list"
  );
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("ALL");
  const [filterSource, setFilterSource] = useState("ALL");
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showConvertDialog, setShowConvertDialog] = useState(false);
  const [showConvertResult, setShowConvertResult] = useState<{ partyId: string; partyName: string; enquiryId: string; enquiryNumber: string } | null>(null);
  const [form, setForm] = useState(BLANK_FORM);
  const [editForm, setEditForm] = useState<any>(null);

  const { data: leads = [], isLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const { data: employees = [] } = useQuery<any[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/leads", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setShowAddSheet(false);
      setForm(BLANK_FORM);
      toast({ title: "Lead created" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/leads/${id}`, data),
    onSuccess: (updated: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      if (selectedLead && updated) setSelectedLead(updated);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/leads/${id}`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({ title: "Lead deleted" });
    },
  });

  const convertMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/leads/${id}/convert`, {}),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      setShowConvertDialog(false);
      setSelectedLead(null);
      setShowConvertResult({
        partyId: data.party?.id,
        partyName: data.party?.partyName,
        enquiryId: data.enquiry?.id,
        enquiryNumber: data.enquiry?.enquiryNumber,
      });
    },
    onError: () => {
      toast({ title: "Conversion failed", variant: "destructive" });
    },
  });

  const filtered = leads.filter(l => {
    const matchSearch = !search ||
      l.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      l.contactName?.toLowerCase().includes(search.toLowerCase());
    const matchStage = filterStage === "ALL" || l.stage === filterStage;
    const matchSource = filterSource === "ALL" || l.source === filterSource;
    return matchSearch && matchStage && matchSource;
  });

  // Stats bar
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const convertedThisMonth = leads.filter(l => l.stage === "CONVERTED" && l.updatedAt && new Date(l.updatedAt) >= thisMonthStart).length;
  const activeLeads = leads.filter(l => !["CONVERTED", "LOST"].includes(l.stage || "")).length;
  const totalConverted = leads.filter(l => l.stage === "CONVERTED").length;
  const conversionRate = leads.length > 0 ? Math.round((totalConverted / leads.length) * 100) : 0;

  function switchView(v: "list" | "kanban") {
    setView(v);
    localStorage.setItem("crm-leads-view", v);
  }

  function moveStage(lead: Lead, direction: "prev" | "next") {
    const idx = STAGES.indexOf(lead.stage || "NEW");
    const newIdx = direction === "next" ? Math.min(idx + 1, STAGES.length - 1) : Math.max(idx - 1, 0);
    if (newIdx !== idx) {
      updateMutation.mutate({ id: lead.id, data: { stage: STAGES[newIdx] } });
    }
  }

  function openLead(lead: Lead) {
    setSelectedLead(lead);
    setEditForm({ ...lead });
  }

  function saveEdit() {
    if (!selectedLead || !editForm) return;
    updateMutation.mutate({ id: selectedLead.id, data: editForm });
    setSelectedLead(editForm);
    toast({ title: "Lead updated" });
  }

  const canConvert = selectedLead && ["QUALIFIED", "PROPOSAL", "NEGOTIATION"].includes(selectedLead.stage || "");

  function AssignedSelect({ value, onChangeName, onChangeId }: { value: string; onChangeName: (n: string) => void; onChangeId: (id: string) => void }) {
    return (
      <Select
        value={value}
        onValueChange={v => {
          const emp = (employees as any[]).find((e: any) => e.id === v);
          onChangeId(v);
          onChangeName(emp ? `${emp.firstName || ""} ${emp.lastName || emp.employeeName || ""}`.trim() : v);
        }}
      >
        <SelectTrigger data-testid="select-lead-assigned">
          <SelectValue placeholder="Select salesperson" />
        </SelectTrigger>
        <SelectContent>
          {(employees as any[]).map((e: any) => (
            <SelectItem key={e.id} value={e.id}>
              {`${e.firstName || ""} ${e.lastName || e.employeeName || ""}`.trim() || e.employeeId}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <UserPlus className="h-6 w-6 text-primary" /> Leads
          </h1>
          <p className="text-muted-foreground text-sm">{leads.length} leads in pipeline</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-md border overflow-hidden">
            <button
              className={`px-3 py-1.5 text-sm flex items-center gap-1.5 ${view === "list" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground"}`}
              onClick={() => switchView("list")}
              data-testid="button-list-view"
            >
              <List className="h-4 w-4" />List
            </button>
            <button
              className={`px-3 py-1.5 text-sm flex items-center gap-1.5 ${view === "kanban" ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground"}`}
              onClick={() => switchView("kanban")}
              data-testid="button-kanban-view"
            >
              <KanbanSquare className="h-4 w-4" />Kanban
            </button>
          </div>
          <Button onClick={() => setShowAddSheet(true)} data-testid="button-add-lead">
            <Plus className="h-4 w-4 mr-1" /> Add Lead
          </Button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total Leads", value: leads.length, color: "text-foreground" },
          { label: "Converted This Month", value: convertedThisMonth, color: "text-green-600" },
          { label: "Active", value: activeLeads, color: "text-blue-600" },
          { label: "Conversion Rate", value: `${conversionRate}%`, color: conversionRate >= 20 ? "text-green-600" : "text-amber-600" },
        ].map(stat => (
          <Card key={stat.label}>
            <div className="p-3 text-center">
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search company or contact..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="input-search-leads"
          />
        </div>
        <Select value={filterStage} onValueChange={setFilterStage}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-stage">
            <SelectValue placeholder="All Stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Stages</SelectItem>
            {STAGES.map(s => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSource} onValueChange={setFilterSource}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-source">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Sources</SelectItem>
            {Object.keys(SOURCE_COLORS).map(s => <SelectItem key={s} value={s}>{formatSourceLabel(s)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* List View */}
      {view === "list" && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="text-left px-4 py-3">Lead #</th>
                  <th className="text-left px-4 py-3">Company</th>
                  <th className="text-left px-4 py-3">Contact</th>
                  <th className="text-left px-4 py-3">Industry</th>
                  <th className="text-left px-4 py-3">Source</th>
                  <th className="text-left px-4 py-3">Stage</th>
                  <th className="text-left px-4 py-3">Score</th>
                  <th className="text-left px-4 py-3">Est. Value</th>
                  <th className="text-left px-4 py-3">Follow-up</th>
                  <th className="text-left px-4 py-3">Assigned</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(lead => {
                  const followupOverdue = lead.followUpDate && isPast(parseISO(lead.followUpDate));
                  return (
                    <tr
                      key={lead.id}
                      className="border-b last:border-0 cursor-pointer"
                      onClick={() => openLead(lead)}
                      data-testid={`lead-row-${lead.id}`}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{lead.leadNumber}</td>
                      <td className="px-4 py-3 font-medium">{lead.companyName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{lead.contactName || "—"}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{(lead as any).industryId || "—"}</td>
                      <td className="px-4 py-3">
                        {lead.source && (
                          <Badge variant="secondary" className={`text-xs ${SOURCE_COLORS[lead.source] || ""}`}>
                            {formatSourceLabel(lead.source)}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className={`text-xs ${STAGE_COLORS[lead.stage || "NEW"] || ""}`}>
                          {STAGE_LABELS[lead.stage || "NEW"]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3"><ScoreBadge score={lead.score || 0} /></td>
                      <td className="px-4 py-3">{formatCurrency(lead.estimatedAnnualValue)}</td>
                      <td className={`px-4 py-3 text-xs ${followupOverdue ? "text-red-600 font-medium" : "text-muted-foreground"}`}>
                        {lead.followUpDate ? format(parseISO(lead.followUpDate), "dd MMM") : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{lead.assignedToName || "—"}</td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" data-testid={`lead-menu-${lead.id}`}>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openLead(lead)}>Edit</DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => { setSelectedLead(lead); setShowConvertDialog(true); }}
                              disabled={!["QUALIFIED", "PROPOSAL", "NEGOTIATION"].includes(lead.stage || "")}
                            >
                              Convert to Customer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => deleteMutation.mutate(lead.id)}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} className="text-center py-12 text-muted-foreground">
                      {isLoading ? "Loading..." : "No leads found. Add your first lead!"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Kanban View */}
      {view === "kanban" && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(stage => {
            const stageLeads = filtered.filter(l => l.stage === stage);
            const totalValue = stageLeads.reduce((s, l) => s + parseFloat(l.estimatedAnnualValue || "0"), 0);
            return (
              <div key={stage} className="flex-shrink-0 w-72" data-testid={`kanban-col-${stage}`}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-medium text-sm">{STAGE_LABELS[stage]}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{stageLeads.length}</Badge>
                    {totalValue > 0 && <span className="text-xs text-muted-foreground">{formatCurrency(totalValue)}</span>}
                  </div>
                </div>
                <div className="space-y-3 min-h-[100px]">
                  {stageLeads.map(lead => {
                    const followupOverdue = lead.followUpDate && isPast(parseISO(lead.followUpDate));
                    const scoreColor = (lead.score || 0) >= 70 ? "bg-green-500" : (lead.score || 0) >= 40 ? "bg-amber-500" : "bg-red-500";
                    return (
                      <Card
                        key={lead.id}
                        className="cursor-pointer hover-elevate"
                        onClick={() => openLead(lead)}
                        data-testid={`kanban-card-${lead.id}`}
                      >
                        <CardContent className="p-3 space-y-2">
                          <div>
                            <div className="font-medium text-sm leading-tight">{lead.companyName}</div>
                            {lead.contactName && <div className="text-xs text-muted-foreground">{lead.contactName}</div>}
                            {(lead as any).industryId && <div className="text-xs text-muted-foreground">{(lead as any).industryId}</div>}
                          </div>
                          <div className="flex items-center justify-between">
                            {lead.source && (
                              <Badge variant="secondary" className={`text-xs ${SOURCE_COLORS[lead.source] || ""}`}>
                                {formatSourceLabel(lead.source)}
                              </Badge>
                            )}
                            <div className="flex items-center gap-1.5">
                              <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${scoreColor}`} style={{ width: `${lead.score || 0}%` }} />
                              </div>
                              <span className="text-xs text-muted-foreground">{lead.score || 0}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-primary">{formatCurrency(lead.estimatedAnnualValue)}</span>
                            {lead.followUpDate && (
                              <span className={followupOverdue ? "text-red-600 font-medium" : "text-muted-foreground"}>
                                {format(parseISO(lead.followUpDate), "dd MMM")}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lead Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="right" className="w-[520px] sm:max-w-[520px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Add New Lead</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div>
              <Label>Company Name *</Label>
              <Input
                className="mt-1"
                value={form.companyName}
                onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                data-testid="input-lead-company"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Contact Name</Label>
                <Input className="mt-1" value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} data-testid="input-lead-contact" />
              </div>
              <div>
                <Label>Designation</Label>
                <Input className="mt-1" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} data-testid="input-lead-designation" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Phone</Label>
                <Input className="mt-1" value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} data-testid="input-lead-phone" />
              </div>
              <div>
                <Label>Email</Label>
                <Input className="mt-1" type="email" value={form.contactEmail} onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))} data-testid="input-lead-email" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Source</Label>
                <Select value={form.source} onValueChange={v => setForm(f => ({ ...f, source: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-lead-source">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(SOURCE_COLORS).map(s => <SelectItem key={s} value={s}>{formatSourceLabel(s)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Industry</Label>
                <Select value={form.industryId} onValueChange={v => setForm(f => ({ ...f, industryId: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-lead-industry">
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Initial Stage</Label>
                <Select value={form.stage} onValueChange={v => setForm(f => ({ ...f, stage: v }))}>
                  <SelectTrigger className="mt-1" data-testid="select-lead-stage">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEW">New</SelectItem>
                    <SelectItem value="CONTACTED">Contacted</SelectItem>
                    <SelectItem value="QUALIFIED">Qualified</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Est. Annual Value (₹)</Label>
                <Input className="mt-1" type="number" value={form.estimatedAnnualValue} onChange={e => setForm(f => ({ ...f, estimatedAnnualValue: e.target.value }))} data-testid="input-lead-value" />
              </div>
            </div>
            <div>
              <Label>Products Needed</Label>
              <div className="mt-1">
                <ProductCombobox value={form.productsNeeded} onChange={v => setForm(f => ({ ...f, productsNeeded: v }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Assigned To</Label>
                <div className="mt-1">
                  <AssignedSelect
                    value={form.assignedToUserId}
                    onChangeName={n => setForm(f => ({ ...f, assignedToName: n }))}
                    onChangeId={id => setForm(f => ({ ...f, assignedToUserId: id }))}
                  />
                </div>
              </div>
              <div>
                <Label>Follow-up Date</Label>
                <Input className="mt-1" type="date" value={form.followUpDate} onChange={e => setForm(f => ({ ...f, followUpDate: e.target.value }))} data-testid="input-lead-followup" />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea className="mt-1" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} data-testid="textarea-lead-notes" />
            </div>
            <Button
              className="w-full"
              onClick={() => createMutation.mutate(form)}
              disabled={!form.companyName || createMutation.isPending}
              data-testid="button-submit-lead"
            >
              {createMutation.isPending ? "Creating..." : "Create Lead"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Lead Detail Sheet */}
      <Sheet open={!!selectedLead} onOpenChange={open => { if (!open) setSelectedLead(null); }}>
        <SheetContent side="right" className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          {selectedLead && editForm && (
            <>
              <SheetHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <SheetTitle>{selectedLead.companyName}</SheetTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className={`text-xs ${STAGE_COLORS[selectedLead.stage || "NEW"]}`}>
                        {STAGE_LABELS[selectedLead.stage || "NEW"]}
                      </Badge>
                      <ScoreBadge score={selectedLead.score || 0} />
                    </div>
                  </div>
                  {canConvert && (
                    <Button size="sm" onClick={() => setShowConvertDialog(true)} data-testid="button-convert-lead">
                      Convert <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveStage(selectedLead, "prev")}
                    disabled={STAGES.indexOf(selectedLead.stage || "NEW") === 0 || updateMutation.isPending}
                    data-testid="button-prev-stage"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" /> Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moveStage(selectedLead, "next")}
                    disabled={STAGES.indexOf(selectedLead.stage || "NEW") === STAGES.length - 1 || updateMutation.isPending}
                    data-testid="button-next-stage"
                  >
                    Next <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </SheetHeader>

              <Tabs defaultValue="overview" className="mt-4">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="activities">Activities</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Company Name</Label>
                      <Input className="mt-1" value={editForm.companyName || ""} onChange={e => setEditForm((f: any) => ({ ...f, companyName: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Contact Name</Label>
                      <Input className="mt-1" value={editForm.contactName || ""} onChange={e => setEditForm((f: any) => ({ ...f, contactName: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Email</Label>
                      <Input className="mt-1" value={editForm.contactEmail || ""} onChange={e => setEditForm((f: any) => ({ ...f, contactEmail: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Phone</Label>
                      <Input className="mt-1" value={editForm.contactPhone || ""} onChange={e => setEditForm((f: any) => ({ ...f, contactPhone: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Source</Label>
                      <Select value={editForm.source || ""} onValueChange={v => setEditForm((f: any) => ({ ...f, source: v }))}>
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.keys(SOURCE_COLORS).map(s => <SelectItem key={s} value={s}>{formatSourceLabel(s)}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Industry</Label>
                      <Select value={editForm.industryId || ""} onValueChange={v => setEditForm((f: any) => ({ ...f, industryId: v }))}>
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Est. Annual Value (₹)</Label>
                      <Input className="mt-1" type="number" value={editForm.estimatedAnnualValue || ""} onChange={e => setEditForm((f: any) => ({ ...f, estimatedAnnualValue: e.target.value }))} />
                    </div>
                    <div>
                      <Label className="text-xs">Assigned To</Label>
                      <div className="mt-1">
                        <AssignedSelect
                          value={editForm.assignedToUserId || ""}
                          onChangeName={n => setEditForm((f: any) => ({ ...f, assignedToName: n }))}
                          onChangeId={id => setEditForm((f: any) => ({ ...f, assignedToUserId: id }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Follow-up Date</Label>
                      <Input className="mt-1" type="date" value={editForm.followUpDate || ""} onChange={e => setEditForm((f: any) => ({ ...f, followUpDate: e.target.value }))} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Products Needed</Label>
                    <div className="mt-1">
                      <ProductCombobox value={editForm.productsNeeded || ""} onChange={v => setEditForm((f: any) => ({ ...f, productsNeeded: v }))} />
                    </div>
                  </div>
                  <Button onClick={saveEdit} disabled={updateMutation.isPending} data-testid="button-save-lead">
                    Save Changes
                  </Button>
                </TabsContent>

                <TabsContent value="activities" className="mt-4">
                  <CrmActivityLog
                    entityType="LEAD"
                    entityId={selectedLead.id}
                    entityName={selectedLead.companyName}
                  />
                </TabsContent>

                <TabsContent value="notes" className="mt-4 space-y-3">
                  <Textarea
                    className="min-h-[200px]"
                    value={editForm.notes || ""}
                    onChange={e => setEditForm((f: any) => ({ ...f, notes: e.target.value }))}
                    placeholder="Add notes about this lead..."
                    data-testid="textarea-lead-detail-notes"
                  />
                  <Button onClick={saveEdit} disabled={updateMutation.isPending}>Save Notes</Button>
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Convert Dialog */}
      <Dialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convert Lead to Customer</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-3">
            <div className="bg-muted/50 rounded-md p-3 text-sm">
              <div className="font-medium">{selectedLead?.companyName}</div>
              <div className="text-muted-foreground mt-1">
                This will automatically:
              </div>
              <ul className="list-disc ml-4 mt-1 text-muted-foreground text-xs space-y-1">
                <li>Create a new Customer record</li>
                <li>Create a new Enquiry linked to the customer</li>
                <li>Mark this lead as Converted</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConvertDialog(false)}>Cancel</Button>
            <Button
              onClick={() => selectedLead && convertMutation.mutate(selectedLead.id)}
              disabled={convertMutation.isPending}
              data-testid="button-confirm-convert"
            >
              {convertMutation.isPending ? "Converting..." : "Confirm Convert"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Convert Success Dialog */}
      <Dialog open={!!showConvertResult} onOpenChange={open => { if (!open) setShowConvertResult(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-green-600">Lead Converted Successfully!</DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-3">
            <p className="text-sm text-muted-foreground">
              The lead has been converted. A new customer and enquiry have been created.
            </p>
            {showConvertResult && (
              <div className="bg-muted/50 rounded-md p-3 space-y-1 text-sm">
                <div><span className="text-muted-foreground">Customer:</span> <strong>{showConvertResult.partyName}</strong></div>
                <div><span className="text-muted-foreground">Enquiry:</span> <strong>{showConvertResult.enquiryNumber}</strong></div>
              </div>
            )}
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowConvertResult(null)}>Close</Button>
            {showConvertResult && (
              <>
                <Link href="/parties">
                  <Button variant="outline" className="gap-2" onClick={() => setShowConvertResult(null)}>
                    <Building2 className="h-4 w-4" /> Open Customer
                  </Button>
                </Link>
                <Link href={`/enquiries/${showConvertResult.enquiryId}/360`}>
                  <Button className="gap-2" onClick={() => setShowConvertResult(null)}>
                    <ExternalLink className="h-4 w-4" /> Open Enquiry
                  </Button>
                </Link>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
