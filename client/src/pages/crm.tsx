import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Users,
  TrendingUp,
  Phone,
  Mail,
  Calendar,
  MessageSquare,
  FileText,
  ArrowUpDown,
  Filter,
  RefreshCw,
  Building2,
  UserCheck,
  UserX,
  DollarSign,
  Target,
  Clock,
  Activity,
  ChevronRight,
  Briefcase,
  CalendarDays,
  ExternalLink,
  ShoppingCart,
} from "lucide-react";
import { Link } from "wouter";
import { Contact, Opportunity } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { ContactFormDialog } from "@/components/contact-form-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { CrmActivityLog } from "@/components/crm-activity-log";

const PIPELINE_STAGES = [
  { key: "prospecting", label: "Prospecting", color: "bg-slate-500" },
  { key: "qualification", label: "Qualification", color: "bg-blue-500" },
  { key: "proposal", label: "Proposal", color: "bg-emerald-500" },
  { key: "negotiation", label: "Negotiation", color: "bg-orange-500" },
  { key: "closed_won", label: "Closed Won", color: "bg-green-500" },
  { key: "closed_lost", label: "Closed Lost", color: "bg-red-500" },
];

export default function CRMPage() {
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | undefined>();
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("lastName");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [opportunityViewMode, setOpportunityViewMode] = useState<"pipeline" | "table">("pipeline");
  const [opportunityStageFilter, setOpportunityStageFilter] = useState<string>("all");
  const [activityTypeFilter, setActivityTypeFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: contacts, isLoading: contactsLoading } = useQuery<Contact[]>({
    queryKey: ["/api/contacts"],
  });

  const { data: opportunities, isLoading: opportunitiesLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  const { data: activities = [], isLoading: activitiesLoading } = useQuery<any[]>({
    queryKey: ["/api/crm-activities"],
    queryFn: async () => {
      const res = await fetch("/api/crm-activities?limit=50");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: salesOrders = [] } = useQuery<any[]>({
    queryKey: ["/api/sales-orders"],
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/contacts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
      toast({ title: "Contact deleted", description: "The contact has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete contact", variant: "destructive" });
    },
  });

  const deleteOpportunityMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/opportunities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
      toast({ title: "Opportunity deleted", description: "The opportunity has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete opportunity", variant: "destructive" });
    },
  });

  const filteredContacts = useMemo(() => {
    return contacts
      ?.filter(contact => {
        const fullName = `${contact.firstName} ${contact.lastName}`.toLowerCase();
        const matchesSearch = 
          fullName.includes(searchTerm.toLowerCase()) ||
          contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (contact.company?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
        const matchesStatus = statusFilter === "all" || contact.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const aValue = a[sortField as keyof Contact];
        const bValue = b[sortField as keyof Contact];
        if (typeof aValue === "string" && typeof bValue === "string") {
          return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        return 0;
      }) || [];
  }, [contacts, searchTerm, statusFilter, sortField, sortDirection]);

  const filteredOpportunities = useMemo(() => {
    return opportunities?.filter(opp => 
      opportunityStageFilter === "all" || opp.stage === opportunityStageFilter
    ) || [];
  }, [opportunities, opportunityStageFilter]);

  const filteredActivities = useMemo(() => {
    return activities?.filter(act => 
      activityTypeFilter === "all" || act.type === activityTypeFilter
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) || [];
  }, [activities, activityTypeFilter]);

  const opportunitiesByStage = useMemo(() => {
    const grouped: Record<string, Opportunity[]> = {};
    PIPELINE_STAGES.forEach(stage => {
      grouped[stage.key] = opportunities?.filter(o => o.stage === stage.key) || [];
    });
    return grouped;
  }, [opportunities]);

  const activeContacts = contacts?.filter(c => c.status === "active").length || 0;
  const inactiveContacts = contacts?.filter(c => c.status === "inactive").length || 0;
  const leadContacts = contacts?.filter(c => c.status === "lead").length || 0;
  const totalContacts = contacts?.length || 0;

  const openOpportunities = opportunities?.filter(o => !o.stage.startsWith("closed")).length || 0;
  const closedWonOpportunities = opportunities?.filter(o => o.stage === "closed_won").length || 0;
  const totalPipelineValue = opportunities?.filter(o => !o.stage.startsWith("closed")).reduce((sum, o) => sum + Number(o.value), 0) || 0;
  const totalClosedValue = opportunities?.filter(o => o.stage === "closed_won").reduce((sum, o) => sum + Number(o.value), 0) || 0;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const activitiesThisWeek = activities?.filter(a => new Date(a.date) >= weekAgo).length || 0;

  const contactStatusData = [
    { name: "Active", value: activeContacts, color: "hsl(var(--chart-1))" },
    { name: "Inactive", value: inactiveContacts, color: "hsl(var(--chart-2))" },
    { name: "Lead", value: leadContacts, color: "hsl(var(--chart-3))" },
  ];

  const pipelineStageData = PIPELINE_STAGES.filter(s => !s.key.startsWith("closed")).map(stage => ({
    stage: stage.label,
    value: opportunities?.filter(o => o.stage === stage.key).reduce((sum, o) => sum + Number(o.value), 0) || 0,
    count: opportunities?.filter(o => o.stage === stage.key).length || 0,
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "inactive": return "secondary";
      case "lead": return "outline";
      default: return "outline";
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case "closed_won": return "default";
      case "closed_lost": return "destructive";
      case "negotiation": return "secondary";
      case "proposal": return "outline";
      default: return "outline";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "call": return Phone;
      case "email": return Mail;
      case "meeting": return Calendar;
      case "note": return FileText;
      default: return MessageSquare;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "call": return "bg-blue-500";
      case "email": return "bg-emerald-500";
      case "meeting": return "bg-green-500";
      case "note": return "bg-yellow-500";
      default: return "bg-muted-foreground";
    }
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setIsContactFormOpen(true);
  };

  const handleDeleteContact = (id: string) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      deleteContactMutation.mutate(id);
    }
  };

  const handleDeleteOpportunity = (id: string) => {
    if (confirm("Are you sure you want to delete this opportunity?")) {
      deleteOpportunityMutation.mutate(id);
    }
  };

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getContactName = (contactId: string) => {
    const contact = contacts?.find(c => c.id === contactId);
    return contact ? `${contact.firstName} ${contact.lastName}` : "Unknown";
  };

  const getContactOpportunities = (contactId: string) => {
    return opportunities?.filter(o => o.contactId === contactId) || [];
  };

  const getContactActivities = (contactId: string) => {
    return activities?.filter(a => a.contactId === contactId).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ) || [];
  };

  const groupActivitiesByContact = useMemo(() => {
    const grouped: Record<string, ActivityType[]> = {};
    filteredActivities.forEach(activity => {
      const contactName = getContactName(activity.contactId);
      if (!grouped[contactName]) {
        grouped[contactName] = [];
      }
      grouped[contactName].push(activity);
    });
    return grouped;
  }, [filteredActivities, contacts]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM - Customer Relationship Management</h1>
          <p className="text-muted-foreground">
            Manage contacts, track opportunities, and monitor customer interactions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ["/api/contacts"] });
              queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
              queryClient.invalidateQueries({ queryKey: ["/api/crm-activities"] });
            }}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => { setEditingContact(undefined); setIsContactFormOpen(true); }} data-testid="button-add-contact">
            <Plus className="w-4 h-4 mr-2" />
            New Contact
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Contacts</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-contacts">{totalContacts}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeContacts} active
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Contacts</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-active-contacts">{activeContacts}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {leadContacts} leads
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open Opportunities</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-open-opportunities">{openOpportunities}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {closedWonOpportunities} won
                </p>
              </div>
              <Target className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pipeline Value</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-pipeline-value">${(totalPipelineValue / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground mt-1">
                  ${(totalClosedValue / 1000).toFixed(0)}k closed
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-activities-week">{activitiesThisWeek}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  activities
                </p>
              </div>
              <Activity className="w-8 h-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-cyan-500/5 border-cyan-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Win Rate</p>
                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400" data-testid="stat-win-rate">
                  {opportunities && opportunities.filter(o => o.stage.startsWith("closed")).length > 0
                    ? Math.round((closedWonOpportunities / opportunities.filter(o => o.stage.startsWith("closed")).length) * 100)
                    : 0}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  conversion
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-cyan-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="contacts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contacts" className="gap-2" data-testid="tab-contacts">
            <Users className="w-4 h-4" />
            Contacts
          </TabsTrigger>
          <TabsTrigger value="opportunities" className="gap-2" data-testid="tab-opportunities">
            <Target className="w-4 h-4" />
            Opportunities
          </TabsTrigger>
          <TabsTrigger value="activities" className="gap-2" data-testid="tab-activities">
            <Activity className="w-4 h-4" />
            Activities
          </TabsTrigger>
          <TabsTrigger value="crm-log" className="gap-2" data-testid="tab-crm-log">
            <Activity className="w-4 h-4" />
            CRM Log
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <TrendingUp className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, company..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-contacts"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="lead">Lead</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredContacts.length} contacts</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {contactsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredContacts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No contacts found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("lastName")}>
                          <div className="flex items-center gap-1">
                            Name
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("company")}>
                          <div className="flex items-center gap-1">
                            Company
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("email")}>
                          <div className="flex items-center gap-1">
                            Email
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Position</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredContacts.map((contact) => (
                        <TableRow
                          key={contact.id}
                          className="cursor-pointer"
                          onClick={() => setSelectedContact(contact)}
                          data-testid={`row-contact-${contact.id}`}
                        >
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                                {contact.firstName[0]}{contact.lastName[0]}
                              </div>
                              {contact.firstName} {contact.lastName}
                            </div>
                          </TableCell>
                          <TableCell>
                            {contact.company ? (
                              <div className="flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-muted-foreground" />
                                {contact.company}
                              </div>
                            ) : "-"}
                          </TableCell>
                          <TableCell className="text-sm">{contact.email}</TableCell>
                          <TableCell className="text-sm">{contact.phone || "-"}</TableCell>
                          <TableCell>{contact.position || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusColor(contact.status)} className="capitalize">
                              {contact.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-actions-${contact.id}`}>
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedContact(contact); }}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditContact(contact); }}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit Contact
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); }}>
                                  <Plus className="w-4 h-4 mr-2" />
                                  Add Activity
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <Link href="/parties" onClick={(e) => e.stopPropagation()}>
                                  <DropdownMenuItem>
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    Open in Party Master
                                  </DropdownMenuItem>
                                </Link>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={(e) => { e.stopPropagation(); handleDeleteContact(contact.id); }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Contact
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Select value={opportunityStageFilter} onValueChange={setOpportunityStageFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-opportunity-stage">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  {PIPELINE_STAGES.map(stage => (
                    <SelectItem key={stage.key} value={stage.key}>{stage.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center border rounded-md">
                <Button
                  variant={opportunityViewMode === "pipeline" ? "secondary" : "ghost"}
                  size="sm"
                  className="rounded-r-none"
                  onClick={() => setOpportunityViewMode("pipeline")}
                  data-testid="button-view-pipeline"
                >
                  Pipeline
                </Button>
                <Button
                  variant={opportunityViewMode === "table" ? "secondary" : "ghost"}
                  size="sm"
                  className="rounded-l-none"
                  onClick={() => setOpportunityViewMode("table")}
                  data-testid="button-view-table"
                >
                  Table
                </Button>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">
              {filteredOpportunities.length} opportunities
            </span>
          </div>

          {/* Recent Sales Orders */}
          {(salesOrders as any[]).length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-base flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    Recent Sales Orders
                  </CardTitle>
                  <Link href="/sales-orders">
                    <Button variant="ghost" size="sm" className="text-xs gap-1">
                      <ExternalLink className="w-3 h-3" />
                      View All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead className="text-right">Value</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(salesOrders as any[]).slice(0, 5).map((so: any) => (
                        <TableRow key={so.id} data-testid={`row-so-${so.id}`}>
                          <TableCell className="font-mono text-xs">{so.orderNumber || so.id?.slice(-8)}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {so.orderDate ? new Date(so.orderDate).toLocaleDateString("en-IN") : "—"}
                          </TableCell>
                          <TableCell className="text-sm">{so.customerName || so.customerId}</TableCell>
                          <TableCell className="text-right font-mono text-xs">
                            {so.totalValue ? `₹${parseFloat(so.totalValue).toLocaleString("en-IN")}` : "—"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-xs ${
                              so.status === "COMPLETED" || so.status === "DELIVERED" ? "bg-green-50 text-green-700" :
                              so.status === "CANCELLED" ? "bg-red-50 text-red-700" :
                              "bg-blue-50 text-blue-700"
                            }`}>
                              {so.status?.replace(/_/g, " ") || "—"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}

          {opportunitiesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {PIPELINE_STAGES.map((stage) => (
                <Card key={stage.key}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-24" />
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : opportunityViewMode === "pipeline" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {PIPELINE_STAGES.map((stage) => {
                const stageOpps = opportunitiesByStage[stage.key] || [];
                const stageValue = stageOpps.reduce((sum, o) => sum + Number(o.value), 0);
                return (
                  <Card key={stage.key} className="min-h-[400px]" data-testid={`pipeline-column-${stage.key}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                          <CardTitle className="text-sm font-medium">{stage.label}</CardTitle>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {stageOpps.length}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        ${(stageValue / 1000).toFixed(0)}k
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <ScrollArea className="h-[320px]">
                        <div className="space-y-2 pr-3">
                          {stageOpps.length === 0 ? (
                            <p className="text-center text-xs text-muted-foreground py-4">
                              No opportunities
                            </p>
                          ) : (
                            stageOpps.map((opp) => (
                              <Card
                                key={opp.id}
                                className="p-3 cursor-pointer hover-elevate"
                                data-testid={`opportunity-card-${opp.id}`}
                              >
                                <div className="space-y-2">
                                  <p className="text-sm font-medium line-clamp-2">{opp.title}</p>
                                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span className="font-mono">${Number(opp.value).toLocaleString()}</span>
                                    <Badge variant="outline" className="text-xs">
                                      {opp.probability}%
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {getContactName(opp.contactId)}
                                  </p>
                                </div>
                              </Card>
                            ))
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Probability</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>Expected Close</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOpportunities.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-12">
                            <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <p className="text-muted-foreground">No opportunities found</p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOpportunities.map((opportunity) => (
                          <TableRow key={opportunity.id} data-testid={`row-opportunity-${opportunity.id}`}>
                            <TableCell className="font-medium">{opportunity.title}</TableCell>
                            <TableCell>{getContactName(opportunity.contactId)}</TableCell>
                            <TableCell className="font-mono">
                              ${Number(opportunity.value).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-primary rounded-full"
                                    style={{ width: `${opportunity.probability}%` }}
                                  />
                                </div>
                                <span className="text-sm">{opportunity.probability}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStageColor(opportunity.stage)} className="capitalize">
                                {opportunity.stage.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {opportunity.expectedCloseDate
                                ? new Date(opportunity.expectedCloseDate).toLocaleDateString()
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit Opportunity
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() => handleDeleteOpportunity(opportunity.id)}
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
              <SelectTrigger className="w-[160px]" data-testid="select-activity-type">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="call">Calls</SelectItem>
                <SelectItem value="email">Emails</SelectItem>
                <SelectItem value="meeting">Meetings</SelectItem>
                <SelectItem value="note">Notes</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">
              {filteredActivities.length} activities
            </span>
          </div>

          <Card>
            <CardContent className="pt-6">
              {activitiesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-start gap-4 p-4 border rounded-md">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : Object.keys(groupActivitiesByContact).length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No activities found</p>
                  <p className="text-sm">Start by adding activities to your contacts</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupActivitiesByContact).map(([contactName, contactActivities]) => (
                    <div key={contactName} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                          {contactName.split(" ").map(n => n[0]).join("")}
                        </div>
                        <h3 className="font-medium">{contactName}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {contactActivities.length}
                        </Badge>
                      </div>
                      <div className="ml-8 border-l-2 border-muted pl-4 space-y-3">
                        {contactActivities.map((activity) => {
                          const Icon = getActivityIcon(activity.type);
                          return (
                            <div
                              key={activity.id}
                              className="flex items-start gap-3 p-3 border rounded-md hover-elevate"
                              data-testid={`activity-${activity.id}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0 ${getActivityColor(activity.type)}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-medium">{activity.subject}</p>
                                    {activity.notes && (
                                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{activity.notes}</p>
                                    )}
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <Badge variant="outline" className="capitalize">{activity.type}</Badge>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {new Date(activity.date).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crm-log" className="space-y-4">
          {selectedContact ? (
            <Card>
              <CardContent className="pt-4">
                <CrmActivityLog
                  entityType="CONTACT"
                  entityId={selectedContact.id}
                  entityName={`${selectedContact.firstName} ${selectedContact.lastName}`}
                />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Select a contact to view CRM activities, or use the global Activities page.
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Status Distribution</CardTitle>
                <CardDescription>Breakdown of contacts by status</CardDescription>
              </CardHeader>
              <CardContent>
                {contactsLoading ? (
                  <Skeleton className="h-[250px] w-full" />
                ) : (
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={contactStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {contactStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="flex justify-center gap-6 mt-4">
                  {contactStatusData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}: {item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pipeline by Stage</CardTitle>
                <CardDescription>Value distribution across pipeline stages</CardDescription>
              </CardHeader>
              <CardContent>
                {opportunitiesLoading ? (
                  <Skeleton className="h-[250px] w-full" />
                ) : (
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={pipelineStageData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, "Value"]} />
                        <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedContact} onOpenChange={(open) => !open && setSelectedContact(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" data-testid="dialog-contact-detail">
          {selectedContact && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold">
                    {selectedContact.firstName[0]}{selectedContact.lastName[0]}
                  </div>
                  <div>
                    <DialogTitle className="text-xl">
                      {selectedContact.firstName} {selectedContact.lastName}
                    </DialogTitle>
                    <DialogDescription>
                      {selectedContact.position && `${selectedContact.position} at `}
                      {selectedContact.company || "No company"}
                    </DialogDescription>
                  </div>
                  <Badge variant={getStatusColor(selectedContact.status)} className="capitalize ml-auto">
                    {selectedContact.status}
                  </Badge>
                </div>
              </DialogHeader>

              <ScrollArea className="flex-1 -mx-6 px-6">
                <div className="space-y-6 py-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Email</p>
                            <p className="text-sm font-medium">{selectedContact.email}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Phone</p>
                            <p className="text-sm font-medium">{selectedContact.phone || "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                          <Building2 className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Company</p>
                            <p className="text-sm font-medium">{selectedContact.company || "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Position</p>
                            <p className="text-sm font-medium">{selectedContact.position || "-"}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Related Opportunities
                    </h3>
                    {getContactOpportunities(selectedContact.id).length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">No opportunities linked to this contact</p>
                    ) : (
                      <div className="grid gap-3">
                        {getContactOpportunities(selectedContact.id).map((opp) => (
                          <Card key={opp.id} className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium">{opp.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  Expected: {opp.expectedCloseDate ? new Date(opp.expectedCloseDate).toLocaleDateString() : "Not set"}
                                </p>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="font-mono font-medium">${Number(opp.value).toLocaleString()}</span>
                                <Badge variant={getStageColor(opp.stage)} className="capitalize">
                                  {opp.stage.replace("_", " ")}
                                </Badge>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      Activity History
                    </h3>
                    {getContactActivities(selectedContact.id).length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">No activities recorded for this contact</p>
                    ) : (
                      <div className="space-y-3">
                        {getContactActivities(selectedContact.id).slice(0, 10).map((activity) => {
                          const Icon = getActivityIcon(activity.type);
                          return (
                            <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-md">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white flex-shrink-0 ${getActivityColor(activity.type)}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-medium">{activity.subject}</p>
                                    {activity.notes && (
                                      <p className="text-sm text-muted-foreground mt-1">{activity.notes}</p>
                                    )}
                                  </div>
                                  <div className="text-right flex-shrink-0">
                                    <Badge variant="outline" className="capitalize">{activity.type}</Badge>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {new Date(activity.date).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </ScrollArea>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedContact(null)}>
                  Close
                </Button>
                <Button onClick={() => { handleEditContact(selectedContact); setSelectedContact(null); }}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Contact
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ContactFormDialog
        open={isContactFormOpen}
        onOpenChange={(open) => {
          setIsContactFormOpen(open);
          if (!open) setEditingContact(undefined);
        }}
        entity={editingContact}
      />
    </div>
  );
}
