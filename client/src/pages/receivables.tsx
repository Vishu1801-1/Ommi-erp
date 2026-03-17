import { useState, useMemo } from "react";
import { usePermissions } from "@/hooks/use-permissions";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  TrendingUp,
} from "lucide-react";
import type { Receivable, Party, Invoice } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPEN", label: "Open" },
  { value: "PARTIAL", label: "Partial" },
  { value: "RECEIVED", label: "Received" },
];

const emptyReceivable = {
  customerId: "",
  invoiceId: "",
  invoiceNumber: "",
  invoiceDate: "",
  dueDate: "",
  invoiceAmount: "",
  receivedAmount: "0",
  balanceAmount: "",
  tcsApplicable: false,
  tcsRate: "",
  tcsAmount: "0",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPEN":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Open</Badge>;
    case "PARTIAL":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Partial</Badge>;
    case "RECEIVED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Received</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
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

function getAgingBucket(dueDate: string): string {
  const today = new Date();
  const due = new Date(dueDate);
  const daysOverdue = differenceInDays(today, due);
  
  if (daysOverdue <= 0) return "Current";
  if (daysOverdue <= 30) return "1-30 Days";
  if (daysOverdue <= 60) return "31-60 Days";
  if (daysOverdue <= 90) return "61-90 Days";
  return "90+ Days";
}

function getAgingColor(bucket: string): string {
  switch (bucket) {
    case "Current": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    case "1-30 Days": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
    case "31-60 Days": return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
    case "61-90 Days": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
    case "90+ Days": return "bg-red-200 text-red-900 dark:bg-red-900/50 dark:text-red-300";
    default: return "";
  }
}

export default function ReceivablesPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyReceivable);
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>();
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: receivables, isLoading, refetch } = useQuery<Receivable[]>({
    queryKey: ["/api/finance/receivables"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: invoicesData } = useQuery<{ invoices: Invoice[] }>({
    queryKey: ["/api/sales/invoices"],
  });
  const invoices = invoicesData?.invoices ?? [];

  const customers = parties?.filter(p => p.isCustomer) || [];
  const postedInvoices = invoices.filter(i => i.status === "POSTED");

  const agingAnalysis = useMemo(() => {
    if (!receivables) return { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
    
    const openReceivables = receivables.filter(r => r.status !== "RECEIVED" && r.status !== "CANCELLED");
    
    return openReceivables.reduce((acc, r) => {
      const bucket = getAgingBucket(r.dueDate);
      const balance = parseFloat(r.balanceAmount || "0");
      
      switch (bucket) {
        case "Current": acc.current += balance; break;
        case "1-30 Days": acc.days30 += balance; break;
        case "31-60 Days": acc.days60 += balance; break;
        case "61-90 Days": acc.days90 += balance; break;
        case "90+ Days": acc.over90 += balance; break;
      }
      return acc;
    }, { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 });
  }, [receivables]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyReceivable) => {
      const invoiceAmount = parseFloat(data.invoiceAmount) || 0;
      const receivedAmount = parseFloat(data.receivedAmount || "0") || 0;
      const tcsAmount = data.tcsApplicable ? (parseFloat(data.tcsAmount || "0") || 0) : 0;
      const tcsRate = data.tcsApplicable ? (parseFloat(data.tcsRate || "0") || 0) : 0;
      
      const res = await apiRequest("POST", "/api/finance/receivables", {
        ...data,
        invoiceDate: invoiceDate ? format(invoiceDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        invoiceAmount: invoiceAmount.toFixed(2),
        receivedAmount: receivedAmount.toFixed(2),
        tcsAmount: tcsAmount.toFixed(2),
        tcsApplicable: data.tcsApplicable,
        tcsRate: data.tcsApplicable ? tcsRate.toFixed(2) : null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/receivables"] });
      setIsCreateOpen(false);
      setFormData(emptyReceivable);
      setInvoiceDate(undefined);
      setDueDate(undefined);
      toast({ title: "Receivable created", description: "The receivable has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create receivable", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.customerId || !formData.invoiceId || !formData.invoiceAmount) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleInvoiceSelect = (invoiceId: string) => {
    const invoice = invoices?.find(i => i.id === invoiceId);
    if (invoice) {
      setFormData({
        ...formData,
        invoiceId,
        invoiceNumber: invoice.invoiceNumber,
        invoiceAmount: invoice.totalAmount || "0",
        customerId: invoice.customerId,
      });
      if (invoice.invoiceDate) {
        setInvoiceDate(new Date(invoice.invoiceDate));
      }
      if (invoice.dueDate) {
        setDueDate(new Date(invoice.dueDate));
      }
    }
  };

  const getCustomerName = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    return customer ? customer.partyName : customerId;
  };

  const filteredReceivables = receivables?.filter(receivable => {
    const matchesSearch = 
      receivable.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getCustomerName(receivable.customerId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || receivable.status === statusFilter;
    const matchesCustomer = customerFilter === "ALL" || receivable.customerId === customerFilter;
    return matchesSearch && matchesStatus && matchesCustomer;
  }) || [];

  const totalOutstanding = receivables?.filter(r => r.status !== "RECEIVED" && r.status !== "CANCELLED")
    .reduce((sum, r) => sum + parseFloat(r.balanceAmount || "0"), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Accounts Receivable</h1>
          <p className="text-muted-foreground">Manage customer invoices and collections</p>
        </div>
        {hasPermission("RECEIVABLES", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-receivable">
            <Plus className="mr-2 h-4 w-4" />
            Create Receivable
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600" data-testid="text-aging-current">
              {formatAmount(agingAnalysis.current.toString())}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>1-30 Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-600" data-testid="text-aging-30">
              {formatAmount(agingAnalysis.days30.toString())}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>31-60 Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-orange-600" data-testid="text-aging-60">
              {formatAmount(agingAnalysis.days60.toString())}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>61-90 Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600" data-testid="text-aging-90">
              {formatAmount(agingAnalysis.days90.toString())}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>90+ Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-800" data-testid="text-aging-over90">
              {formatAmount(agingAnalysis.over90.toString())}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5">
          <CardHeader className="pb-2">
            <CardDescription>Total Outstanding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold" data-testid="text-total-outstanding">
              {formatAmount(totalOutstanding.toString())}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Receivables</CardTitle>
              <Badge variant="secondary" data-testid="text-receivable-count">
                {receivables?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search receivables..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full sm:w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={customerFilter} onValueChange={setCustomerFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-customer-filter">
                  <SelectValue placeholder="Filter by customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.partyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-36" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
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
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Aging</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>TCS</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReceivables.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        No receivables found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReceivables.map((receivable) => {
                      const aging = getAgingBucket(receivable.dueDate);
                      return (
                        <TableRow key={receivable.id} data-testid={`row-receivable-${receivable.id}`}>
                          <TableCell className="font-medium" data-testid={`text-customer-${receivable.id}`}>
                            {getCustomerName(receivable.customerId)}
                          </TableCell>
                          <TableCell className="font-mono" data-testid={`text-invoice-${receivable.id}`}>
                            {receivable.invoiceNumber}
                          </TableCell>
                          <TableCell data-testid={`text-invoice-date-${receivable.id}`}>
                            {receivable.invoiceDate ? format(new Date(receivable.invoiceDate), "dd/MM/yyyy") : "-"}
                          </TableCell>
                          <TableCell data-testid={`text-due-date-${receivable.id}`}>
                            {receivable.dueDate ? format(new Date(receivable.dueDate), "dd/MM/yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            {receivable.status !== "RECEIVED" && (
                              <Badge className={getAgingColor(aging)} data-testid={`text-aging-${receivable.id}`}>
                                {aging}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono" data-testid={`text-amount-${receivable.id}`}>
                            {formatAmount(receivable.invoiceAmount)}
                          </TableCell>
                          <TableCell className="text-right font-mono" data-testid={`text-received-${receivable.id}`}>
                            {formatAmount(receivable.receivedAmount)}
                          </TableCell>
                          <TableCell className="text-right font-mono font-medium" data-testid={`text-balance-${receivable.id}`}>
                            {formatAmount(receivable.balanceAmount)}
                          </TableCell>
                          <TableCell>
                            {receivable.tcsApplicable && (
                              <div className="text-xs text-muted-foreground" data-testid={`text-tcs-${receivable.id}`}>
                                {formatAmount(receivable.tcsAmount)}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>{getStatusBadge(receivable.status)}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Receivable</DialogTitle>
            <DialogDescription>
              Record a new customer invoice receivable
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="invoiceId">Select Invoice *</Label>
              <Select
                value={formData.invoiceId}
                onValueChange={handleInvoiceSelect}
              >
                <SelectTrigger data-testid="select-invoice">
                  <SelectValue placeholder="Select posted invoice" />
                </SelectTrigger>
                <SelectContent>
                  {postedInvoices.map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.invoiceNumber} - {formatAmount(invoice.totalAmount)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerId">Customer</Label>
                <Select
                  value={formData.customerId}
                  onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                  disabled
                >
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="Auto-filled from invoice" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.partyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <Input
                  id="invoiceNumber"
                  value={formData.invoiceNumber}
                  disabled
                  data-testid="input-invoice-number"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Invoice Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !invoiceDate && "text-muted-foreground")}
                      data-testid="button-invoice-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {invoiceDate ? format(invoiceDate, "dd/MM/yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={invoiceDate} onSelect={setInvoiceDate} />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}
                      data-testid="button-due-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dueDate ? format(dueDate, "dd/MM/yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={dueDate} onSelect={setDueDate} />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceAmount">Invoice Amount</Label>
              <Input
                id="invoiceAmount"
                type="number"
                value={formData.invoiceAmount}
                onChange={(e) => setFormData({ ...formData, invoiceAmount: e.target.value })}
                placeholder="0.00"
                data-testid="input-invoice-amount"
              />
            </div>
            
            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="tcsApplicable"
                  checked={formData.tcsApplicable}
                  onCheckedChange={(checked) => setFormData({ ...formData, tcsApplicable: checked === true })}
                  data-testid="checkbox-tcs"
                />
                <Label htmlFor="tcsApplicable">TCS Applicable</Label>
              </div>
              
              {formData.tcsApplicable && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tcsRate">TCS Rate (%)</Label>
                    <Input
                      id="tcsRate"
                      type="number"
                      value={formData.tcsRate}
                      onChange={(e) => setFormData({ ...formData, tcsRate: e.target.value })}
                      placeholder="0"
                      data-testid="input-tcs-rate"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tcsAmount">TCS Amount</Label>
                    <Input
                      id="tcsAmount"
                      type="number"
                      value={formData.tcsAmount}
                      onChange={(e) => setFormData({ ...formData, tcsAmount: e.target.value })}
                      placeholder="0.00"
                      data-testid="input-tcs-amount"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={createMutation.isPending}
              data-testid="button-submit"
            >
              {createMutation.isPending ? "Creating..." : "Create Receivable"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
