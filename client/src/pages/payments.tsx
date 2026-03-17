import { useState, useMemo } from "react";
import { usePermissions } from "@/hooks/use-permissions";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  Wallet,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  Link2,
} from "lucide-react";
import type { Payment, PaymentAllocation, Party, Payable, Receivable, ChartOfAccount } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "POSTED", label: "Posted" },
  { value: "CLEARED", label: "Cleared" },
  { value: "BOUNCED", label: "Bounced" },
];

const paymentModes = [
  { value: "CASH", label: "Cash" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "NEFT", label: "NEFT" },
  { value: "RTGS", label: "RTGS" },
  { value: "UPI", label: "UPI" },
];

const emptyPayment = {
  paymentNumber: "",
  paymentDate: "",
  paymentType: "OUTGOING",
  partyId: "",
  paymentMode: "NEFT",
  bankAccountId: "",
  chequeNumber: "",
  chequeDate: "",
  transactionRef: "",
  amount: "",
  tdsAmount: "0",
  netAmount: "",
  narration: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "POSTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Posted</Badge>;
    case "CLEARED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Cleared</Badge>;
    case "BOUNCED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Bounced</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "INCOMING":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`type-${type}`}>
        <ArrowDownLeft className="h-3 w-3 mr-1" />
        Incoming
      </Badge>;
    case "OUTGOING":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid={`type-${type}`}>
        <ArrowUpRight className="h-3 w-3 mr-1" />
        Outgoing
      </Badge>;
    default:
      return <Badge variant="outline" data-testid={`type-${type}`}>{type}</Badge>;
  }
}

function getModeBadge(mode: string | null) {
  switch (mode) {
    case "CASH": return <Badge variant="outline">Cash</Badge>;
    case "CHEQUE": return <Badge variant="outline">Cheque</Badge>;
    case "NEFT": return <Badge variant="outline">NEFT</Badge>;
    case "RTGS": return <Badge variant="outline">RTGS</Badge>;
    case "UPI": return <Badge variant="outline">UPI</Badge>;
    default: return <Badge variant="outline">{mode}</Badge>;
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

export default function PaymentsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAllocateOpen, setIsAllocateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyPayment);
  const [paymentDate, setPaymentDate] = useState<Date | undefined>();
  const [chequeDate, setChequeDate] = useState<Date | undefined>();
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [allocations, setAllocations] = useState<{ documentId: string; amount: string }[]>([]);
  const { toast } = useToast();

  const { data: payments, isLoading, refetch } = useQuery<Payment[]>({
    queryKey: ["/api/finance/payments"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: payables } = useQuery<Payable[]>({
    queryKey: ["/api/finance/payables"],
  });

  const { data: receivables } = useQuery<Receivable[]>({
    queryKey: ["/api/finance/receivables"],
  });

  const { data: accounts } = useQuery<ChartOfAccount[]>({
    queryKey: ["/api/finance/chart-of-accounts"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];
  const customers = parties?.filter(p => p.isCustomer) || [];
  const bankAccounts = accounts?.filter(a => a.accountName.toLowerCase().includes("bank")) || [];

  const openPayables = payables?.filter(p => p.status === "OPEN" || p.status === "PARTIAL") || [];
  const openReceivables = receivables?.filter(r => r.status === "OPEN" || r.status === "PARTIAL") || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyPayment) => {
      const amount = parseFloat(data.amount);
      const tdsAmount = parseFloat(data.tdsAmount || "0");
      const netAmount = amount - tdsAmount;
      
      const res = await apiRequest("POST", "/api/finance/payments", {
        ...data,
        paymentDate: paymentDate ? format(paymentDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        chequeDate: chequeDate ? format(chequeDate, "yyyy-MM-dd") : null,
        amount: amount.toString(),
        tdsAmount: tdsAmount.toString(),
        netAmount: netAmount.toString(),
        bankAccountId: data.bankAccountId || null,
        chequeNumber: data.chequeNumber || null,
        transactionRef: data.transactionRef || null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payments"] });
      setIsCreateOpen(false);
      setFormData(emptyPayment);
      setPaymentDate(undefined);
      setChequeDate(undefined);
      toast({ title: "Payment created", description: "The payment has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create payment", variant: "destructive" });
    },
  });

  const postMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/finance/payments/${id}/status`, { status: "POSTED" });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payables"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/receivables"] });
      toast({ title: "Payment posted", description: "The payment has been posted." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to post payment", variant: "destructive" });
    },
  });

  const allocateMutation = useMutation({
    mutationFn: async ({ paymentId, allocs }: { paymentId: string; allocs: typeof allocations }) => {
      const payment = payments?.find(p => p.id === paymentId);
      const documentType = payment?.paymentType === "OUTGOING" ? "PAYABLE" : "RECEIVABLE";
      
      for (const alloc of allocs) {
        const allocatedAmount = parseFloat(alloc.amount || "0") || 0;
        if (alloc.documentId && allocatedAmount > 0) {
          await apiRequest("POST", `/api/finance/payments/${paymentId}/allocations`, {
            documentType,
            documentId: alloc.documentId,
            allocatedAmount: allocatedAmount.toFixed(2),
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/payables"] });
      queryClient.invalidateQueries({ queryKey: ["/api/finance/receivables"] });
      setIsAllocateOpen(false);
      setAllocations([]);
      toast({ title: "Allocations saved", description: "Payment has been allocated to invoices." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to allocate payment", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.paymentNumber || !formData.partyId || !formData.amount) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleAllocate = () => {
    if (!selectedPaymentId) return;
    const validAllocations = allocations.filter(a => a.documentId && parseFloat(a.amount) > 0);
    if (validAllocations.length === 0) {
      toast({ title: "Validation Error", description: "Please enter at least one allocation.", variant: "destructive" });
      return;
    }
    allocateMutation.mutate({ paymentId: selectedPaymentId, allocs: validAllocations });
  };

  const openAllocateDialog = (payment: Payment) => {
    setSelectedPaymentId(payment.id);
    const docs = payment.paymentType === "OUTGOING" ? openPayables : openReceivables;
    setAllocations(docs.map(d => ({ documentId: d.id, amount: "" })));
    setIsAllocateOpen(true);
  };

  const updateAllocation = (index: number, amount: string) => {
    const newAllocations = [...allocations];
    newAllocations[index] = { ...newAllocations[index], amount };
    setAllocations(newAllocations);
  };

  const getPartyName = (partyId: string) => {
    const party = parties?.find(p => p.id === partyId);
    return party ? party.partyName : partyId;
  };

  const filteredPayments = payments?.filter(payment => {
    const matchesSearch = 
      payment.paymentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getPartyName(payment.partyId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || payment.status === statusFilter;
    const matchesType = typeFilter === "ALL" || payment.paymentType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  const relevantParties = formData.paymentType === "OUTGOING" ? suppliers : customers;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Payments</h1>
          <p className="text-muted-foreground">Manage incoming and outgoing payments</p>
        </div>
        {hasPermission("PAYMENTS", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-payment">
            <Plus className="mr-2 h-4 w-4" />
            Create Payment
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">All Payments</CardTitle>
              <Badge variant="secondary" data-testid="text-payment-count">
                {payments?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search payments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full sm:w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-36" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  <SelectItem value="INCOMING">Incoming</SelectItem>
                  <SelectItem value="OUTGOING">Outgoing</SelectItem>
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
                    <TableHead>Payment #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Party</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Net Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No payments found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPayments.map((payment) => (
                      <TableRow key={payment.id} data-testid={`row-payment-${payment.id}`}>
                        <TableCell className="font-mono" data-testid={`text-payment-number-${payment.id}`}>
                          {payment.paymentNumber}
                        </TableCell>
                        <TableCell data-testid={`text-payment-date-${payment.id}`}>
                          {payment.paymentDate ? format(new Date(payment.paymentDate), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell>{getTypeBadge(payment.paymentType)}</TableCell>
                        <TableCell className="font-medium" data-testid={`text-party-${payment.id}`}>
                          {getPartyName(payment.partyId)}
                        </TableCell>
                        <TableCell>{getModeBadge(payment.paymentMode)}</TableCell>
                        <TableCell className="text-right font-mono" data-testid={`text-amount-${payment.id}`}>
                          {formatAmount(payment.amount)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium" data-testid={`text-net-amount-${payment.id}`}>
                          {formatAmount(payment.netAmount)}
                        </TableCell>
                        <TableCell>{getStatusBadge(payment.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {payment.status === "DRAFT" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => postMutation.mutate(payment.id)}
                                disabled={postMutation.isPending}
                                data-testid={`button-post-${payment.id}`}
                              >
                                <CheckCircle2 className="mr-1 h-4 w-4" />
                                Post
                              </Button>
                            )}
                            {payment.status === "POSTED" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openAllocateDialog(payment)}
                                data-testid={`button-allocate-${payment.id}`}
                              >
                                <Link2 className="mr-1 h-4 w-4" />
                                Allocate
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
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
            <DialogTitle>Create Payment</DialogTitle>
            <DialogDescription>
              Record a new incoming or outgoing payment
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentNumber">Payment Number *</Label>
                <Input
                  id="paymentNumber"
                  value={formData.paymentNumber}
                  onChange={(e) => setFormData({ ...formData, paymentNumber: e.target.value })}
                  placeholder="e.g., PAY-001"
                  data-testid="input-payment-number"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !paymentDate && "text-muted-foreground")}
                      data-testid="button-payment-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {paymentDate ? format(paymentDate, "dd/MM/yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={paymentDate} onSelect={setPaymentDate} />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentType">Payment Type *</Label>
                <Select
                  value={formData.paymentType}
                  onValueChange={(value) => setFormData({ ...formData, paymentType: value, partyId: "" })}
                >
                  <SelectTrigger data-testid="select-payment-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OUTGOING">Outgoing (to Supplier)</SelectItem>
                    <SelectItem value="INCOMING">Incoming (from Customer)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="partyId">{formData.paymentType === "OUTGOING" ? "Supplier *" : "Customer *"}</Label>
                <Select
                  value={formData.partyId}
                  onValueChange={(value) => setFormData({ ...formData, partyId: value })}
                >
                  <SelectTrigger data-testid="select-party">
                    <SelectValue placeholder={`Select ${formData.paymentType === "OUTGOING" ? "supplier" : "customer"}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {relevantParties.map((party) => (
                      <SelectItem key={party.id} value={party.id}>
                        {party.partyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMode">Payment Mode *</Label>
                <Select
                  value={formData.paymentMode}
                  onValueChange={(value) => setFormData({ ...formData, paymentMode: value })}
                >
                  <SelectTrigger data-testid="select-payment-mode">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentModes.map((mode) => (
                      <SelectItem key={mode.value} value={mode.value}>
                        {mode.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {formData.paymentMode === "CHEQUE" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="chequeNumber">Cheque Number</Label>
                  <Input
                    id="chequeNumber"
                    value={formData.chequeNumber}
                    onChange={(e) => setFormData({ ...formData, chequeNumber: e.target.value })}
                    placeholder="e.g., 123456"
                    data-testid="input-cheque-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cheque Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !chequeDate && "text-muted-foreground")}
                        data-testid="button-cheque-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {chequeDate ? format(chequeDate, "dd/MM/yyyy") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={chequeDate} onSelect={setChequeDate} />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
            
            {(formData.paymentMode === "NEFT" || formData.paymentMode === "RTGS" || formData.paymentMode === "UPI") && (
              <div className="space-y-2">
                <Label htmlFor="transactionRef">Transaction Reference</Label>
                <Input
                  id="transactionRef"
                  value={formData.transactionRef}
                  onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
                  placeholder="e.g., UTR number"
                  data-testid="input-transaction-ref"
                />
              </div>
            )}
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => {
                    const amount = parseFloat(e.target.value) || 0;
                    const tds = parseFloat(formData.tdsAmount) || 0;
                    setFormData({ 
                      ...formData, 
                      amount: e.target.value,
                      netAmount: (amount - tds).toString()
                    });
                  }}
                  placeholder="0.00"
                  data-testid="input-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tdsAmount">TDS Amount</Label>
                <Input
                  id="tdsAmount"
                  type="number"
                  value={formData.tdsAmount}
                  onChange={(e) => {
                    const tds = parseFloat(e.target.value) || 0;
                    const amount = parseFloat(formData.amount) || 0;
                    setFormData({ 
                      ...formData, 
                      tdsAmount: e.target.value,
                      netAmount: (amount - tds).toString()
                    });
                  }}
                  placeholder="0.00"
                  data-testid="input-tds-amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="netAmount">Net Amount</Label>
                <Input
                  id="netAmount"
                  type="number"
                  value={formData.netAmount}
                  disabled
                  placeholder="0.00"
                  data-testid="input-net-amount"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bankAccountId">Bank Account</Label>
              <Select
                value={formData.bankAccountId || "_none"}
                onValueChange={(value) => setFormData({ ...formData, bankAccountId: value === "_none" ? "" : value })}
              >
                <SelectTrigger data-testid="select-bank-account">
                  <SelectValue placeholder="Select bank account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">None</SelectItem>
                  {bankAccounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.accountCode} - {account.accountName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="narration">Narration</Label>
              <Textarea
                id="narration"
                value={formData.narration}
                onChange={(e) => setFormData({ ...formData, narration: e.target.value })}
                placeholder="Payment description"
                rows={2}
                data-testid="textarea-narration"
              />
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
              {createMutation.isPending ? "Creating..." : "Create Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAllocateOpen} onOpenChange={setIsAllocateOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Allocate Payment to Invoices</DialogTitle>
            <DialogDescription>
              Allocate the payment amount to open invoices
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="text-right w-[150px]">Allocate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allocations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No open invoices found.
                    </TableCell>
                  </TableRow>
                ) : (
                  allocations.map((alloc, index) => {
                    const doc = [...openPayables, ...openReceivables].find(d => d.id === alloc.documentId);
                    if (!doc) return null;
                    const isPayable = 'supplierId' in doc;
                    const partyId = isPayable ? (doc as Payable).supplierId : (doc as Receivable).customerId;
                    
                    return (
                      <TableRow key={alloc.documentId}>
                        <TableCell className="font-mono">{doc.invoiceNumber}</TableCell>
                        <TableCell>{getPartyName(partyId)}</TableCell>
                        <TableCell>{doc.dueDate ? format(new Date(doc.dueDate), "dd/MM/yyyy") : "-"}</TableCell>
                        <TableCell className="text-right font-mono">{formatAmount(doc.balanceAmount)}</TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            value={alloc.amount}
                            onChange={(e) => updateAllocation(index, e.target.value)}
                            placeholder="0.00"
                            className="text-right"
                            data-testid={`input-allocate-${index}`}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAllocateOpen(false)} data-testid="button-cancel-allocate">
              Cancel
            </Button>
            <Button 
              onClick={handleAllocate} 
              disabled={allocateMutation.isPending}
              data-testid="button-submit-allocate"
            >
              {allocateMutation.isPending ? "Saving..." : "Save Allocations"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
