import { useState } from "react";
import { usePermissions } from "@/hooks/use-permissions";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  BookOpen,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import type { JournalEntry, JournalEntryLine, ChartOfAccount, Party } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type JournalEntryWithLines = JournalEntry & { lines?: JournalEntryLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "POSTED", label: "Posted" },
  { value: "REVERSED", label: "Reversed" },
];

const entryTypeOptions = [
  { value: "MANUAL", label: "Manual Entry" },
  { value: "SALES", label: "Sales" },
  { value: "PURCHASE", label: "Purchase" },
  { value: "PAYMENT", label: "Payment" },
  { value: "RECEIPT", label: "Receipt" },
  { value: "ADJUSTMENT", label: "Adjustment" },
];

const emptyEntry = {
  entryNumber: "",
  entryDate: "",
  entryType: "MANUAL",
  reference: "",
  narration: "",
};

const emptyLine = {
  lineNumber: 1,
  accountId: "",
  debitAmount: "",
  creditAmount: "",
  partyId: "",
  narration: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "POSTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Posted</Badge>;
    case "REVERSED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Reversed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "MANUAL":
      return <Badge variant="outline" data-testid={`type-${type}`}>Manual</Badge>;
    case "SALES":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`type-${type}`}>Sales</Badge>;
    case "PURCHASE":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`type-${type}`}>Purchase</Badge>;
    case "PAYMENT":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid={`type-${type}`}>Payment</Badge>;
    case "RECEIPT":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`type-${type}`}>Receipt</Badge>;
    case "ADJUSTMENT":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`type-${type}`}>Adjustment</Badge>;
    default:
      return <Badge variant="outline" data-testid={`type-${type}`}>{type}</Badge>;
  }
}

function formatAmount(amount: string | null): string {
  if (!amount) return "₹0.00";
  const num = parseFloat(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(num);
}

export default function JournalEntriesPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyEntry);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [entryDate, setEntryDate] = useState<Date | undefined>();
  const [entryLines, setEntryLines] = useState<Record<string, JournalEntryLine[]>>({});
  const { toast } = useToast();

  const { data: entries, isLoading, refetch } = useQuery<JournalEntry[]>({
    queryKey: ["/api/finance/journal-entries"],
  });

  const { data: accounts } = useQuery<ChartOfAccount[]>({
    queryKey: ["/api/finance/chart-of-accounts"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const leafAccounts = accounts?.filter(a => !a.isGroup) || [];

  const loadEntryLines = async (entryId: string) => {
    if (entryLines[entryId]) return;
    try {
      const res = await fetch(`/api/finance/journal-entries/${entryId}/lines`, { credentials: "include" });
      const lines = await res.json();
      setEntryLines(prev => ({ ...prev, [entryId]: lines }));
    } catch (error) {
      console.error("Failed to load entry lines", error);
    }
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      loadEntryLines(id);
    }
    setExpandedRows(newExpanded);
  };

  const createMutation = useMutation({
    mutationFn: async (data: { entry: typeof emptyEntry; lines: typeof emptyLine[] }) => {
      // Filter to only include lines with valid amounts
      const validLines = data.lines.filter(line => {
        const debit = parseFloat(line.debitAmount) || 0;
        const credit = parseFloat(line.creditAmount) || 0;
        return line.accountId && (debit > 0 || credit > 0);
      });

      if (validLines.length === 0) {
        throw new Error("At least one line with debit or credit is required");
      }

      // Format lines for API
      const formattedLines = validLines.map((line, i) => ({
        lineNumber: i + 1,
        accountId: line.accountId,
        debitAmount: (parseFloat(line.debitAmount) || 0).toFixed(2),
        creditAmount: (parseFloat(line.creditAmount) || 0).toFixed(2),
        partyId: line.partyId || null,
        narration: line.narration || null,
      }));

      // Send entry with lines in a single request
      const entryRes = await apiRequest("POST", "/api/finance/journal-entries", {
        ...data.entry,
        entryDate: entryDate ? format(entryDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        lines: formattedLines,
      });

      if (!entryRes.ok) {
        const errorData = await entryRes.json();
        throw new Error(errorData.error || "Failed to create journal entry");
      }

      return await entryRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/journal-entries"] });
      setIsCreateOpen(false);
      setFormData(emptyEntry);
      setFormLines([{ ...emptyLine }]);
      setEntryDate(undefined);
      toast({ title: "Journal Entry created", description: "The journal entry has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create journal entry", variant: "destructive" });
    },
  });

  const postMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/finance/journal-entries/${id}/post`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/journal-entries"] });
      toast({ title: "Entry posted", description: "The journal entry has been posted." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to post entry", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.entryNumber || !formData.narration) {
      toast({ title: "Validation Error", description: "Please fill in required fields.", variant: "destructive" });
      return;
    }
    
    const validLines = formLines.filter(l => l.accountId && (l.debitAmount || l.creditAmount));
    if (validLines.length === 0) {
      toast({ title: "Validation Error", description: "At least one line is required.", variant: "destructive" });
      return;
    }
    
    const totalDebit = validLines.reduce((sum, l) => sum + parseFloat(l.debitAmount || "0"), 0);
    const totalCredit = validLines.reduce((sum, l) => sum + parseFloat(l.creditAmount || "0"), 0);
    
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      toast({ 
        title: "Balance Error", 
        description: `Debits (${formatAmount(totalDebit.toString())}) must equal Credits (${formatAmount(totalCredit.toString())})`,
        variant: "destructive" 
      });
      return;
    }
    
    createMutation.mutate({ entry: formData, lines: formLines });
  };

  const addLine = () => {
    setFormLines([...formLines, { ...emptyLine, lineNumber: formLines.length + 1 }]);
  };

  const removeLine = (index: number) => {
    if (formLines.length > 1) {
      setFormLines(formLines.filter((_, i) => i !== index));
    }
  };

  const updateLine = (index: number, field: string, value: string) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormLines(newLines);
  };

  const filteredEntries = entries?.filter(entry => {
    const matchesSearch = 
      entry.entryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.narration?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || entry.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getAccountName = (accountId: string) => {
    const account = accounts?.find(a => a.id === accountId);
    return account ? `${account.accountCode} - ${account.accountName}` : accountId;
  };

  const getPartyName = (partyId: string | null) => {
    if (!partyId) return "-";
    const party = parties?.find(p => p.id === partyId);
    return party ? party.partyName : partyId;
  };

  const totalDebit = formLines.reduce((sum, l) => sum + parseFloat(l.debitAmount || "0"), 0);
  const totalCredit = formLines.reduce((sum, l) => sum + parseFloat(l.creditAmount || "0"), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Journal Entries</h1>
          <p className="text-muted-foreground">Manage accounting journal entries</p>
        </div>
        {hasPermission("JOURNAL_ENTRIES", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-entry">
            <Plus className="mr-2 h-4 w-4" />
            Create Journal Entry
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Entries</CardTitle>
              <Badge variant="secondary" data-testid="text-entry-count">
                {entries?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search entries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full sm:w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead className="w-[150px]">Entry Number</TableHead>
                    <TableHead className="w-[120px]">Date</TableHead>
                    <TableHead className="w-[120px]">Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right w-[150px]">Total Amount</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No journal entries found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEntries.map((entry) => (
                      <Collapsible key={entry.id} asChild open={expandedRows.has(entry.id)}>
                        <>
                          <TableRow data-testid={`row-entry-${entry.id}`}>
                            <TableCell>
                              <CollapsibleTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => toggleRow(entry.id)}
                                  data-testid={`button-expand-${entry.id}`}
                                >
                                  {expandedRows.has(entry.id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            </TableCell>
                            <TableCell className="font-mono" data-testid={`text-entry-number-${entry.id}`}>
                              {entry.entryNumber}
                            </TableCell>
                            <TableCell data-testid={`text-entry-date-${entry.id}`}>
                              {entry.entryDate ? format(new Date(entry.entryDate), "dd/MM/yyyy") : "-"}
                            </TableCell>
                            <TableCell>{getTypeBadge(entry.entryType)}</TableCell>
                            <TableCell className="truncate max-w-[200px]" data-testid={`text-reference-${entry.id}`}>
                              {entry.reference || entry.narration}
                            </TableCell>
                            <TableCell className="text-right font-mono" data-testid={`text-amount-${entry.id}`}>
                              {formatAmount(entry.totalDebit)}
                            </TableCell>
                            <TableCell>{getStatusBadge(entry.status)}</TableCell>
                            <TableCell>
                              {entry.status === "DRAFT" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => postMutation.mutate(entry.id)}
                                  disabled={postMutation.isPending}
                                  data-testid={`button-post-${entry.id}`}
                                >
                                  <CheckCircle2 className="mr-1 h-4 w-4" />
                                  Post
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                          <CollapsibleContent asChild>
                            <TableRow className="bg-muted/30" data-testid={`row-lines-${entry.id}`}>
                              <TableCell colSpan={8} className="p-4">
                                <div className="rounded border">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead className="w-[50px]">#</TableHead>
                                        <TableHead>Account</TableHead>
                                        <TableHead className="text-right w-[150px]">Debit</TableHead>
                                        <TableHead className="text-right w-[150px]">Credit</TableHead>
                                        <TableHead>Party</TableHead>
                                        <TableHead>Narration</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {entryLines[entry.id]?.map((line) => (
                                        <TableRow key={line.id}>
                                          <TableCell>{line.lineNumber}</TableCell>
                                          <TableCell>{getAccountName(line.accountId)}</TableCell>
                                          <TableCell className="text-right font-mono">
                                            {parseFloat(line.debitAmount || "0") > 0 ? formatAmount(line.debitAmount) : "-"}
                                          </TableCell>
                                          <TableCell className="text-right font-mono">
                                            {parseFloat(line.creditAmount || "0") > 0 ? formatAmount(line.creditAmount) : "-"}
                                          </TableCell>
                                          <TableCell>{getPartyName(line.partyId)}</TableCell>
                                          <TableCell className="truncate max-w-[200px]">{line.narration || "-"}</TableCell>
                                        </TableRow>
                                      )) || (
                                        <TableRow>
                                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                                            Loading lines...
                                          </TableCell>
                                        </TableRow>
                                      )}
                                    </TableBody>
                                  </Table>
                                </div>
                              </TableCell>
                            </TableRow>
                          </CollapsibleContent>
                        </>
                      </Collapsible>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Journal Entry</DialogTitle>
            <DialogDescription>
              Add a new journal entry with debit and credit lines
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entryNumber">Entry Number *</Label>
                <Input
                  id="entryNumber"
                  value={formData.entryNumber}
                  onChange={(e) => setFormData({ ...formData, entryNumber: e.target.value })}
                  placeholder="e.g., JE-2024-001"
                  data-testid="input-entry-number"
                />
              </div>
              <div className="space-y-2">
                <Label>Entry Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !entryDate && "text-muted-foreground")}
                      data-testid="button-entry-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {entryDate ? format(entryDate, "dd/MM/yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={entryDate} onSelect={setEntryDate} />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="entryType">Entry Type *</Label>
                <Select
                  value={formData.entryType}
                  onValueChange={(value) => setFormData({ ...formData, entryType: value })}
                >
                  <SelectTrigger data-testid="select-entry-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {entryTypeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reference">Reference</Label>
                <Input
                  id="reference"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="e.g., INV-001"
                  data-testid="input-reference"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="narration">Narration *</Label>
                <Input
                  id="narration"
                  value={formData.narration}
                  onChange={(e) => setFormData({ ...formData, narration: e.target.value })}
                  placeholder="Description of the entry"
                  data-testid="input-narration"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Entry Lines</Label>
                <Button variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                  <Plus className="mr-1 h-4 w-4" />
                  Add Line
                </Button>
              </div>
              
              <div className="rounded border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Account *</TableHead>
                      <TableHead className="w-[150px]">Debit</TableHead>
                      <TableHead className="w-[150px]">Credit</TableHead>
                      <TableHead className="w-[180px]">Party</TableHead>
                      <TableHead>Narration</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formLines.map((line, index) => (
                      <TableRow key={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Select
                            value={line.accountId}
                            onValueChange={(value) => updateLine(index, "accountId", value)}
                          >
                            <SelectTrigger data-testid={`select-account-${index}`}>
                              <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                            <SelectContent>
                              {leafAccounts.map((account) => (
                                <SelectItem key={account.id} value={account.id}>
                                  {account.accountCode} - {account.accountName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.debitAmount}
                            onChange={(e) => updateLine(index, "debitAmount", e.target.value)}
                            placeholder="0.00"
                            data-testid={`input-debit-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.creditAmount}
                            onChange={(e) => updateLine(index, "creditAmount", e.target.value)}
                            placeholder="0.00"
                            data-testid={`input-credit-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={line.partyId || "_none"}
                            onValueChange={(value) => updateLine(index, "partyId", value === "_none" ? "" : value)}
                          >
                            <SelectTrigger data-testid={`select-party-${index}`}>
                              <SelectValue placeholder="Optional" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="_none">None</SelectItem>
                              {parties?.map((party) => (
                                <SelectItem key={party.id} value={party.id}>
                                  {party.partyName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={line.narration}
                            onChange={(e) => updateLine(index, "narration", e.target.value)}
                            placeholder="Line description"
                            data-testid={`input-line-narration-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeLine(index)}
                            disabled={formLines.length === 1}
                            data-testid={`button-remove-line-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-medium">
                      <TableCell colSpan={2} className="text-right">Totals:</TableCell>
                      <TableCell className="font-mono" data-testid="text-total-debit">
                        {formatAmount(totalDebit.toString())}
                      </TableCell>
                      <TableCell className="font-mono" data-testid="text-total-credit">
                        {formatAmount(totalCredit.toString())}
                      </TableCell>
                      <TableCell colSpan={3}>
                        {isBalanced ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Balanced
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            Difference: {formatAmount(Math.abs(totalDebit - totalCredit).toString())}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={createMutation.isPending || !isBalanced}
              data-testid="button-submit"
            >
              {createMutation.isPending ? "Creating..." : "Create Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
