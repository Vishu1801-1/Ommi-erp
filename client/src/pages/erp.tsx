import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Eye,
  XCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  CreditCard,
  Wallet,
  ArrowUpDown,
  Filter,
  Download,
  RefreshCw,
  Building2,
  PieChart,
  BarChart3,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Calendar,
  Banknote,
  Landmark,
  CircleDollarSign,
  ArrowRightLeft,
  Activity,
} from "lucide-react";
import { GeneralLedger, Transaction } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";


const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function ERPPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<string>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(["Asset", "Liability", "Equity", "Revenue", "Expense"]));
  const { toast } = useToast();

  const { data: financeDashboard } = useQuery<{ monthlyTrend: any[]; receivablesOutstanding: number; payablesOutstanding: number }>({
    queryKey: ["/api/finance/dashboard-summary"],
  });

  const monthlyTrendData = financeDashboard?.monthlyTrend || [];
  const transactionVolumeData = (financeDashboard?.monthlyTrend || []).map(m => ({ month: m.month, transactions: 0 }));

  const { data: accounts, isLoading: accountsLoading } = useQuery<GeneralLedger[]>({
    queryKey: ["/api/general-ledger"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const voidMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/transactions/${id}`, { status: "voided" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Transaction voided", description: "The transaction has been marked as void." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to void transaction", variant: "destructive" });
    },
  });

  const filteredTransactions = useMemo(() => {
    return transactions
      ?.filter(t => {
        const matchesSearch = 
          t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (t.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
        const matchesStatus = statusFilter === "all" || t.status === statusFilter;
        const matchesAccount = accountFilter === "all" || t.accountId === accountFilter;
        const matchesType = typeFilter === "all" || 
          (typeFilter === "debit" && Number(t.debit) > 0) ||
          (typeFilter === "credit" && Number(t.credit) > 0);
        return matchesSearch && matchesStatus && matchesAccount && matchesType;
      })
      .sort((a, b) => {
        if (sortField === "date") {
          return sortDirection === "asc" 
            ? new Date(a.date).getTime() - new Date(b.date).getTime()
            : new Date(b.date).getTime() - new Date(a.date).getTime();
        }
        const aValue = a[sortField as keyof Transaction];
        const bValue = b[sortField as keyof Transaction];
        if (typeof aValue === "string" && typeof bValue === "string") {
          return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        return 0;
      }) || [];
  }, [transactions, searchTerm, statusFilter, accountFilter, typeFilter, sortField, sortDirection]);

  const totalAssets = useMemo(() => 
    accounts?.filter((a) => a.accountType === "Asset")
      .reduce((sum, a) => sum + Number(a.balance), 0) || 0,
    [accounts]
  );

  const totalLiabilities = useMemo(() => 
    accounts?.filter((a) => a.accountType === "Liability")
      .reduce((sum, a) => sum + Number(a.balance), 0) || 0,
    [accounts]
  );

  const totalRevenue = useMemo(() => 
    accounts?.filter((a) => a.accountType === "Revenue")
      .reduce((sum, a) => sum + Number(a.balance), 0) || 0,
    [accounts]
  );

  const totalExpenses = useMemo(() => 
    accounts?.filter((a) => a.accountType === "Expense")
      .reduce((sum, a) => sum + Number(a.balance), 0) || 0,
    [accounts]
  );

  const totalEquity = useMemo(() => 
    accounts?.filter((a) => a.accountType === "Equity")
      .reduce((sum, a) => sum + Number(a.balance), 0) || 0,
    [accounts]
  );

  const netIncome = totalRevenue - totalExpenses;
  const pendingTransactions = transactions?.filter(t => t.status === "pending").length || 0;

  const accountsByType = useMemo(() => {
    const grouped: Record<string, GeneralLedger[]> = {
      Asset: [],
      Liability: [],
      Equity: [],
      Revenue: [],
      Expense: [],
    };
    accounts?.forEach(account => {
      if (grouped[account.accountType]) {
        grouped[account.accountType].push(account);
      }
    });
    return grouped;
  }, [accounts]);

  const accountTypeBreakdown = useMemo(() => [
    { name: "Assets", value: totalAssets, color: CHART_COLORS[0] },
    { name: "Liabilities", value: totalLiabilities, color: CHART_COLORS[1] },
    { name: "Equity", value: totalEquity, color: CHART_COLORS[2] },
    { name: "Revenue", value: totalRevenue, color: CHART_COLORS[3] },
    { name: "Expenses", value: totalExpenses, color: CHART_COLORS[4] },
  ].filter(item => item.value > 0), [totalAssets, totalLiabilities, totalEquity, totalRevenue, totalExpenses]);

  const topAccountsByActivity = useMemo(() => {
    if (!transactions || !accounts) return [];
    const activityCount: Record<string, number> = {};
    transactions.forEach(t => {
      activityCount[t.accountId] = (activityCount[t.accountId] || 0) + 1;
    });
    return Object.entries(activityCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([accountId, count]) => {
        const account = accounts.find(a => a.id === accountId);
        return {
          name: account?.accountName || "Unknown",
          transactions: count,
        };
      });
  }, [transactions, accounts]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "posted": return "default";
      case "pending": return "outline";
      case "voided": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "posted": return <CheckCircle2 className="w-3 h-3" />;
      case "pending": return <Clock className="w-3 h-3" />;
      case "voided": return <XCircle className="w-3 h-3" />;
      default: return <AlertCircle className="w-3 h-3" />;
    }
  };

  const getAccountById = (id: string) => accounts?.find(a => a.id === id);

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const toggleGroup = (group: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(group)) {
      newExpanded.delete(group);
    } else {
      newExpanded.add(group);
    }
    setExpandedGroups(newExpanded);
  };

  const formatCurrency = (value: number | string) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(num);
  };

  const handleVoid = (id: string) => {
    if (confirm("Are you sure you want to void this transaction? This action cannot be undone.")) {
      voidMutation.mutate(id);
    }
  };

  const getAccountTypeIcon = (type: string) => {
    switch (type) {
      case "Asset": return <Wallet className="w-4 h-4" />;
      case "Liability": return <CreditCard className="w-4 h-4" />;
      case "Equity": return <Landmark className="w-4 h-4" />;
      case "Revenue": return <TrendingUp className="w-4 h-4" />;
      case "Expense": return <TrendingDown className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case "Asset": return "text-blue-600 dark:text-blue-400";
      case "Liability": return "text-red-600 dark:text-red-400";
      case "Equity": return "text-emerald-600 dark:text-emerald-400";
      case "Revenue": return "text-green-600 dark:text-green-400";
      case "Expense": return "text-orange-600 dark:text-orange-400";
      default: return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Enterprise Resource Planning</h1>
          <p className="text-muted-foreground">
            Financial management, general ledger, and reporting
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-add-transaction">
            <Plus className="w-4 h-4 mr-2" />
            New Transaction
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Assets</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-assets">
                  {formatCurrency(totalAssets)}
                </p>
              </div>
              <Wallet className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Liabilities</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-total-liabilities">
                  {formatCurrency(totalLiabilities)}
                </p>
              </div>
              <CreditCard className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-total-revenue">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-total-expenses">
                  {formatCurrency(totalExpenses)}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net Income</p>
                <p className={`text-2xl font-bold ${netIncome >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`} data-testid="stat-net-income">
                  {formatCurrency(netIncome)}
                </p>
              </div>
              <CircleDollarSign className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-pending">
                  {pendingTransactions}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="ledger" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ledger" className="gap-2" data-testid="tab-general-ledger">
            <Banknote className="w-4 h-4" />
            General Ledger
          </TabsTrigger>
          <TabsTrigger value="accounts" className="gap-2" data-testid="tab-accounts">
            <Building2 className="w-4 h-4" />
            Accounts Overview
          </TabsTrigger>
          <TabsTrigger value="reports" className="gap-2" data-testid="tab-reports">
            <FileText className="w-4 h-4" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ledger" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by reference, description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-transactions"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px]" data-testid="select-status-filter">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="posted">Posted</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="voided">Voided</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={accountFilter} onValueChange={setAccountFilter}>
                    <SelectTrigger className="w-[160px]" data-testid="select-account-filter">
                      <SelectValue placeholder="Account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Accounts</SelectItem>
                      {accounts?.map(account => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.accountName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[130px]" data-testid="select-type-filter">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="debit">Debit</SelectItem>
                      <SelectItem value="credit">Credit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredTransactions.length} transactions</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/transactions"] })}
                    data-testid="button-refresh-transactions"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No transactions found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("date")}>
                          <div className="flex items-center gap-1">
                            Date
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("description")}>
                          <div className="flex items-center gap-1">
                            Description
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Account</TableHead>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.map((transaction) => {
                        const account = getAccountById(transaction.accountId);
                        return (
                          <TableRow 
                            key={transaction.id}
                            className="cursor-pointer"
                            onClick={() => setSelectedTransaction(transaction)}
                            data-testid={`row-transaction-${transaction.id}`}
                          >
                            <TableCell className="text-sm">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                {new Date(transaction.date).toLocaleDateString()}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {transaction.reference || "-"}
                            </TableCell>
                            <TableCell>
                              <div className="max-w-[200px] truncate">{transaction.description}</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                {account?.accountName || "Unknown"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {Number(transaction.debit) > 0 ? (
                                <span className="text-green-600 dark:text-green-400">
                                  {formatCurrency(transaction.debit!)}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {Number(transaction.credit) > 0 ? (
                                <span className="text-red-600 dark:text-red-400">
                                  {formatCurrency(transaction.credit!)}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusColor(transaction.status)} className="gap-1">
                                {getStatusIcon(transaction.status)}
                                {transaction.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-actions-${transaction.id}`}>
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedTransaction(transaction); }}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  {transaction.status !== "voided" && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem 
                                        className="text-destructive"
                                        onClick={(e) => { e.stopPropagation(); handleVoid(transaction.id); }}
                                      >
                                        <XCircle className="w-4 h-4 mr-2" />
                                        Void Transaction
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accounts" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Chart of Accounts</h2>
              <p className="text-sm text-muted-foreground">Accounts grouped by type with balances</p>
            </div>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Account
            </Button>
          </div>

          {accountsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(accountsByType).map(([type, typeAccounts]) => (
                <Card key={type}>
                  <Collapsible
                    open={expandedGroups.has(type)}
                    onOpenChange={() => toggleGroup(type)}
                  >
                    <CollapsibleTrigger className="w-full">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-md ${
                              type === "Asset" ? "bg-blue-500/10" :
                              type === "Liability" ? "bg-red-500/10" :
                              type === "Equity" ? "bg-emerald-500/10" :
                              type === "Revenue" ? "bg-green-500/10" :
                              "bg-orange-500/10"
                            }`}>
                              <span className={getAccountTypeColor(type)}>
                                {getAccountTypeIcon(type)}
                              </span>
                            </div>
                            <div className="text-left">
                              <CardTitle className="text-base">{type} Accounts</CardTitle>
                              <CardDescription>{typeAccounts.length} accounts</CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Total Balance</p>
                              <p className={`text-lg font-bold ${getAccountTypeColor(type)}`}>
                                {formatCurrency(typeAccounts.reduce((sum, a) => sum + Number(a.balance), 0))}
                              </p>
                            </div>
                            {expandedGroups.has(type) ? (
                              <ChevronDown className="w-5 h-5 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <div className="rounded-md border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Account Name</TableHead>
                                <TableHead>Currency</TableHead>
                                <TableHead className="text-right">Balance</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {typeAccounts.length === 0 ? (
                                <TableRow>
                                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No {type.toLowerCase()} accounts found
                                  </TableCell>
                                </TableRow>
                              ) : (
                                typeAccounts.map((account) => (
                                  <TableRow key={account.id} data-testid={`row-account-${account.id}`}>
                                    <TableCell className="font-mono text-sm">{account.accountCode}</TableCell>
                                    <TableCell className="font-medium">{account.accountName}</TableCell>
                                    <TableCell>
                                      <Badge variant="outline" className="font-normal">
                                        {account.currency}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="text-right font-mono font-medium">
                                      {formatCurrency(account.balance)}
                                    </TableCell>
                                    <TableCell>
                                      <Badge variant="default" className="gap-1">
                                        <CheckCircle2 className="w-3 h-3" />
                                        Active
                                      </Badge>
                                    </TableCell>
                                  </TableRow>
                                ))
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Trial Balance
                </CardTitle>
                <CardDescription>Summary of all account balances</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Account Type</TableHead>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Assets</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalAssets)}</TableCell>
                        <TableCell className="text-right font-mono">-</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Liabilities</TableCell>
                        <TableCell className="text-right font-mono">-</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalLiabilities)}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Equity</TableCell>
                        <TableCell className="text-right font-mono">-</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalEquity)}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Revenue</TableCell>
                        <TableCell className="text-right font-mono">-</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalRevenue)}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Expenses</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalExpenses)}</TableCell>
                        <TableCell className="text-right font-mono">-</TableCell>
                      </TableRow>
                      <TableRow className="bg-muted/50 font-bold">
                        <TableCell>Total</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalAssets + totalExpenses)}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(totalLiabilities + totalEquity + totalRevenue)}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Income Statement
                </CardTitle>
                <CardDescription>Revenue and expense summary</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-md bg-green-500/10">
                    <span className="font-medium">Total Revenue</span>
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">{formatCurrency(totalRevenue)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-md bg-orange-500/10">
                    <span className="font-medium">Total Expenses</span>
                    <span className="text-lg font-bold text-orange-600 dark:text-orange-400">{formatCurrency(totalExpenses)}</span>
                  </div>
                  <Separator />
                  <div className={`flex items-center justify-between p-4 rounded-md ${netIncome >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                    <span className="font-semibold">Net Income</span>
                    <span className={`text-xl font-bold ${netIncome >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatCurrency(netIncome)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Landmark className="w-5 h-5" />
                  Balance Sheet
                </CardTitle>
                <CardDescription>Assets, liabilities, and equity overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Assets</h4>
                    <div className="flex items-center justify-between p-3 rounded-md bg-blue-500/10">
                      <span className="font-medium">Total Assets</span>
                      <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(totalAssets)}</span>
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Liabilities & Equity</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 rounded-md bg-red-500/10">
                        <span className="font-medium">Total Liabilities</span>
                        <span className="font-bold text-red-600 dark:text-red-400">{formatCurrency(totalLiabilities)}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-md bg-emerald-500/10">
                        <span className="font-medium">Total Equity</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalEquity)}</span>
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between p-3 rounded-md bg-muted">
                    <span className="font-semibold">Total Liabilities & Equity</span>
                    <span className="text-lg font-bold">{formatCurrency(totalLiabilities + totalEquity)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5" />
                  Cash Flow Statement
                </CardTitle>
                <CardDescription>Coming soon</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Activity className="w-12 h-12 mb-4 opacity-50" />
                  <p className="font-medium">Cash Flow Analysis</p>
                  <p className="text-sm">This report is under development</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Expenses Trend</CardTitle>
                <CardDescription>Monthly comparison over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyTrendData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-4))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--chart-2))"
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                      name="Revenue"
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      stroke="hsl(var(--chart-4))"
                      fillOpacity={1}
                      fill="url(#colorExpenses)"
                      name="Expenses"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Type Breakdown</CardTitle>
                <CardDescription>Distribution of balances by account type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={accountTypeBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {accountTypeBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction Volume</CardTitle>
                <CardDescription>Number of transactions by month</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={transactionVolumeData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                    />
                    <Bar dataKey="transactions" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Accounts by Activity</CardTitle>
                <CardDescription>Most active accounts by transaction count</CardDescription>
              </CardHeader>
              <CardContent>
                {topAccountsByActivity.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <BarChart3 className="w-12 h-12 mb-4 opacity-50" />
                    <p>No transaction data available</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topAccountsByActivity} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        className="text-xs" 
                        tick={{ fill: "hsl(var(--muted-foreground))" }} 
                        width={120}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Bar dataKey="transactions" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedTransaction} onOpenChange={() => setSelectedTransaction(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Transaction Details
            </DialogTitle>
            <DialogDescription>
              Complete information about this financial transaction
            </DialogDescription>
          </DialogHeader>
          {selectedTransaction && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 p-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Reference Number</p>
                    <p className="font-mono font-medium">{selectedTransaction.reference || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">
                      {new Date(selectedTransaction.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="font-medium">{selectedTransaction.description}</p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Account</p>
                  {(() => {
                    const account = getAccountById(selectedTransaction.accountId);
                    return account ? (
                      <div className="flex items-center gap-3 p-3 rounded-md bg-muted">
                        <div className={`p-2 rounded-md ${
                          account.accountType === "Asset" ? "bg-blue-500/10" :
                          account.accountType === "Liability" ? "bg-red-500/10" :
                          account.accountType === "Equity" ? "bg-emerald-500/10" :
                          account.accountType === "Revenue" ? "bg-green-500/10" :
                          "bg-orange-500/10"
                        }`}>
                          <span className={getAccountTypeColor(account.accountType)}>
                            {getAccountTypeIcon(account.accountType)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{account.accountName}</p>
                          <p className="text-sm text-muted-foreground">{account.accountCode} - {account.accountType}</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Unknown account</p>
                    );
                  })()}
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-md bg-green-500/10">
                    <p className="text-sm text-muted-foreground mb-1">Debit Amount</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {Number(selectedTransaction.debit) > 0 ? formatCurrency(selectedTransaction.debit!) : "-"}
                    </p>
                  </div>
                  <div className="p-4 rounded-md bg-red-500/10">
                    <p className="text-sm text-muted-foreground mb-1">Credit Amount</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {Number(selectedTransaction.credit) > 0 ? formatCurrency(selectedTransaction.credit!) : "-"}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Status & Audit Trail</p>
                  <div className="flex items-center gap-4">
                    <Badge variant={getStatusColor(selectedTransaction.status)} className="gap-1">
                      {getStatusIcon(selectedTransaction.status)}
                      {selectedTransaction.status}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Transaction ID: {selectedTransaction.id}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  {selectedTransaction.status !== "voided" && (
                    <>
                      <Button variant="outline" onClick={() => setSelectedTransaction(null)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={() => { 
                          handleVoid(selectedTransaction.id); 
                          setSelectedTransaction(null);
                        }}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Void Transaction
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
