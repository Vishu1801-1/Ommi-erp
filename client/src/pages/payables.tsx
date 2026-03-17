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
  FileText,
  TrendingDown,
  AlertCircle,
} from "lucide-react";
import type { Payable, Party } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPEN", label: "Open" },
  { value: "PARTIAL", label: "Partial" },
  { value: "PAID", label: "Paid" },
];

const emptyPayable = {
  supplierId: "",
  invoiceNumber: "",
  invoiceDate: "",
  dueDate: "",
  invoiceAmount: "",
  paidAmount: "0",
  balanceAmount: "",
  tdsApplicable: false,
  tdsSection: "",
  tdsRate: "",
  tdsAmount: "0",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPEN":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Open</Badge>;
    case "PARTIAL":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Partial</Badge>;
    case "PAID":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Paid</Badge>;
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

export default function PayablesPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [supplierFilter, setSupplierFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyPayable);
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>();
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: payables, isLoading, refetch } = useQuery<Payable[]>({
    queryKey: ["/api/finance/payables"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];

  const agingAnalysis = useMemo(() => {
    if (!payables) return { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
    
    const openPayables = payables.filter(p => p.status !== "PAID" && p.status !== "CANCELLED");
    
    return openPayables.reduce((acc, p) => {
      const bucket = getAgingBucket(p.dueDate);
      const balance = parseFloat(p.balanceAmount || "0");
      
      switch (bucket) {
        case "Current": acc.current += balance; break;
        case "1-30 Days": acc.days30 += balance; break;
        case "31-60 Days": acc.days60 += balance; break;
        case "61-90 Days": acc.days90 += balance; break;
        case "90+ Days": acc.over90 += balance; break;
      }
      return acc;
    }, { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 });
  }, [payables]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyPayable) => {
      const invoiceAmount = parseFloat(data.invoiceAmount) || 0;
      const paidAmount = parseFloat(data.paidAmount || "0") || 0;
      const tdsAmount = data.tdsApplicable ? (parseFloat(data.tdsAmount || "0") || 0) : 0;
      const tdsRate = data.tdsApplicable ? (parseFloat(data.tdsRate || "0") || 0) : 0;
      
      const res = await apiRequest("POST", "/api/finance/payables", {
        ...data,
        invoiceDate: invoiceDate ? format(invoiceDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        invoiceAmount: invoiceAmount.toFixed(2),
        paidAmount: paidAmount.toFixed(2),
        tdsAmount: tdsAmount.toFixed(2),
        tdsApplicable: data.tdsApplicable,
        tdsSection: data.tdsApplicable ? data.tdsSection : null,
        tdsRate: data.tdsApplicable ? tdsRate.toFixed(2) : null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payables"] });
      setIsCreateOpen(false);
      setFormData(emptyPayable);
      setInvoiceDate(undefined);
      setDueDate(undefined);
      toast({ title: "Payable created", description: "The payable has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create payable", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.supplierId || !formData.invoiceNumber || !formData.invoiceAmount) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const getSupplierName = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    return supplier ? supplier.partyName : supplierId;
  };

  const filteredPayables = payables?.filter(payable => {
    const matchesSearch = 
      payable.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getSupplierName(payable.supplierId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || payable.status === statusFilter;
    const matchesSupplier = supplierFilter === "ALL" || payable.supplierId === supplierFilter;
    return matchesSearch && matchesStatus && matchesSupplier;
  }) || [];

  const totalOutstanding = payables?.filter(p => p.status !== "PAID" && p.status !== "CANCELLED")
    .reduce((sum, p) => sum + parseFloat(p.balanceAmount || "0"), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Accounts Payable</h1>
          <p className="text-muted-foreground">Manage supplier invoices and payments</p>
        </div>
        {hasPermission("PAYABLES", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-payable">
            <Plus className="mr-2 h-4 w-4" />
            Create Payable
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
              <TrendingDown className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Payables</CardTitle>
              <Badge variant="secondary" data-testid="text-payable-count">
                {payables?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search payables..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full sm:w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-supplier-filter">
                  <SelectValue placeholder="Filter by supplier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Suppliers</SelectItem>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.partyName}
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
                    <TableHead>Supplier</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Aging</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>TDS</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayables.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        No payables found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPayables.map((payable) => {
                      const aging = getAgingBucket(payable.dueDate);
                      return (
                        <TableRow key={payable.id} data-testid={`row-payable-${payable.id}`}>
                          <TableCell className="font-medium" data-testid={`text-supplier-${payable.id}`}>
                            {getSupplierName(payable.supplierId)}
                          </TableCell>
                          <TableCell className="font-mono" data-testid={`text-invoice-${payable.id}`}>
                            {payable.invoiceNumber}
                          </TableCell>
                          <TableCell data-testid={`text-invoice-date-${payable.id}`}>
                            {payable.invoiceDate ? format(new Date(payable.invoiceDate), "dd/MM/yyyy") : "-"}
                          </TableCell>
                          <TableCell data-testid={`text-due-date-${payable.id}`}>
                            {payable.dueDate ? format(new Date(payable.dueDate), "dd/MM/yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            {payable.status !== "PAID" && (
                              <Badge className={getAgingColor(aging)} data-testid={`text-aging-${payable.id}`}>
                                {aging}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono" data-testid={`text-amount-${payable.id}`}>
                            {formatAmount(payable.invoiceAmount)}
                          </TableCell>
                          <TableCell className="text-right font-mono" data-testid={`text-paid-${payable.id}`}>
                            {formatAmount(payable.paidAmount)}
                          </TableCell>
                          <TableCell className="text-right font-mono font-medium" data-testid={`text-balance-${payable.id}`}>
                            {formatAmount(payable.balanceAmount)}
                          </TableCell>
                          <TableCell>
                            {payable.tdsApplicable && (
                              <div className="text-xs text-muted-foreground" data-testid={`text-tds-${payable.id}`}>
                                {payable.tdsSection}: {formatAmount(payable.tdsAmount)}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>{getStatusBadge(payable.status)}</TableCell>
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
            <DialogTitle>Create Payable</DialogTitle>
            <DialogDescription>
              Record a new supplier invoice payable
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="supplierId">Supplier *</Label>
                <Select
                  value={formData.supplierId}
                  onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
                >
                  <SelectTrigger data-testid="select-supplier">
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.partyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">Invoice Number *</Label>
                <Input
                  id="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  placeholder="e.g., INV-001"
                  data-testid="input-invoice-number"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Invoice Date *</Label>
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
                <Label>Due Date *</Label>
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
              <Label htmlFor="invoiceAmount">Invoice Amount *</Label>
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
                  id="tdsApplicable"
                  checked={formData.tdsApplicable}
                  onCheckedChange={(checked) => setFormData({ ...formData, tdsApplicable: checked === true })}
                  data-testid="checkbox-tds"
                />
                <Label htmlFor="tdsApplicable">TDS Applicable</Label>
              </div>
              
              {formData.tdsApplicable && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tdsSection">TDS Section</Label>
                    <Select
                      value={formData.tdsSection}
                      onValueChange={(value) => setFormData({ ...formData, tdsSection: value })}
                    >
                      <SelectTrigger data-testid="select-tds-section">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="194C">194C - Contractor</SelectItem>
                        <SelectItem value="194J">194J - Professional</SelectItem>
                        <SelectItem value="194A">194A - Interest</SelectItem>
                        <SelectItem value="194H">194H - Commission</SelectItem>
                        <SelectItem value="194I">194I - Rent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tdsRate">TDS Rate (%)</Label>
                    <Input
                      id="tdsRate"
                      type="number"
                      value={formData.tdsRate}
                      onChange={(e) => setFormData({ ...formData, tdsRate: e.target.value })}
                      placeholder="0"
                      data-testid="input-tds-rate"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tdsAmount">TDS Amount</Label>
                    <Input
                      id="tdsAmount"
                      type="number"
                      value={formData.tdsAmount}
                      onChange={(e) => setFormData({ ...formData, tdsAmount: e.target.value })}
                      placeholder="0.00"
                      data-testid="input-tds-amount"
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
              {createMutation.isPending ? "Creating..." : "Create Payable"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
