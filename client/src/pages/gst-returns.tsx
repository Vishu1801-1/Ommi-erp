import { useState } from "react";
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
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  FileText,
  CheckCircle2,
  Send,
  Eye,
} from "lucide-react";
import type { GstReturn } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PREPARED", label: "Prepared" },
  { value: "FILED", label: "Filed" },
];

const returnTypes = [
  { value: "GSTR1", label: "GSTR-1 (Outward Supplies)" },
  { value: "GSTR2", label: "GSTR-2 (Inward Supplies)" },
  { value: "GSTR3B", label: "GSTR-3B (Summary Return)" },
  { value: "GSTR9", label: "GSTR-9 (Annual Return)" },
];

const emptyReturn = {
  returnType: "GSTR3B",
  returnPeriod: "",
  taxableValue: "0",
  cgstAmount: "0",
  sgstAmount: "0",
  igstAmount: "0",
  cessAmount: "0",
  totalTaxAmount: "0",
  filingDate: "",
  acknowledgementNumber: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "PREPARED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Prepared</Badge>;
    case "FILED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Filed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getReturnTypeBadge(type: string | null) {
  switch (type) {
    case "GSTR1":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">GSTR-1</Badge>;
    case "GSTR2":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">GSTR-2</Badge>;
    case "GSTR3B":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">GSTR-3B</Badge>;
    case "GSTR9":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">GSTR-9</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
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

function formatPeriod(period: string): string {
  if (!period) return "-";
  const [year, month] = period.split("-");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${monthNames[parseInt(month) - 1]} ${year}`;
}

export default function GstReturnsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [formData, setFormData] = useState(emptyReturn);
  const [filingDate, setFilingDate] = useState<Date | undefined>();
  const [selectedReturn, setSelectedReturn] = useState<GstReturn | null>(null);
  const { toast } = useToast();

  const { data: gstReturns, isLoading, refetch } = useQuery<GstReturn[]>({
    queryKey: ["/api/finance/gst-returns"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyReturn) => {
      const cgst = parseFloat(data.cgstAmount || "0");
      const sgst = parseFloat(data.sgstAmount || "0");
      const igst = parseFloat(data.igstAmount || "0");
      const cess = parseFloat(data.cessAmount || "0");
      const totalTax = cgst + sgst + igst + cess;
      
      const res = await apiRequest("POST", "/api/finance/gst-returns", {
        ...data,
        totalTaxAmount: totalTax.toString(),
        filingDate: filingDate ? format(filingDate, "yyyy-MM-dd") : null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/gst-returns"] });
      setIsCreateOpen(false);
      setFormData(emptyReturn);
      setFilingDate(undefined);
      toast({ title: "GST Return created", description: "The GST return has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create GST return", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, acknowledgementNumber, filingDate }: { id: string; status: string; acknowledgementNumber?: string; filingDate?: string }) => {
      const res = await apiRequest("PATCH", `/api/finance/gst-returns/${id}/status`, {
        status,
        acknowledgementNumber,
        filingDate,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/gst-returns"] });
      toast({ title: "Status updated", description: "The GST return status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.returnType || !formData.returnPeriod) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const markPrepared = (gstReturn: GstReturn) => {
    statusMutation.mutate({ id: gstReturn.id, status: "PREPARED" });
  };

  const markFiled = (gstReturn: GstReturn) => {
    const ackNumber = prompt("Enter Acknowledgement Number:");
    if (!ackNumber) return;
    
    statusMutation.mutate({ 
      id: gstReturn.id, 
      status: "FILED", 
      acknowledgementNumber: ackNumber,
      filingDate: format(new Date(), "yyyy-MM-dd")
    });
  };

  const viewDetails = (gstReturn: GstReturn) => {
    setSelectedReturn(gstReturn);
    setIsViewOpen(true);
  };

  const updateTaxAmount = (field: string, value: string) => {
    const newData = { ...formData, [field]: value };
    const cgst = parseFloat(newData.cgstAmount || "0");
    const sgst = parseFloat(newData.sgstAmount || "0");
    const igst = parseFloat(newData.igstAmount || "0");
    const cess = parseFloat(newData.cessAmount || "0");
    newData.totalTaxAmount = (cgst + sgst + igst + cess).toString();
    setFormData(newData);
  };

  const filteredReturns = gstReturns?.filter(gstReturn => {
    const matchesSearch = 
      gstReturn.returnPeriod.toLowerCase().includes(searchTerm.toLowerCase()) ||
      gstReturn.acknowledgementNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || gstReturn.status === statusFilter;
    const matchesType = typeFilter === "ALL" || gstReturn.returnType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  }) || [];

  const generatePeriodOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = format(date, "yyyy-MM");
      options.push({ value, label: formatPeriod(value) });
    }
    return options;
  };

  const periodOptions = generatePeriodOptions();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">GST Returns</h1>
          <p className="text-muted-foreground">Manage GST return filings</p>
        </div>
        {hasPermission("GST_RETURNS", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-return">
            <Plus className="mr-2 h-4 w-4" />
            Create GST Return
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">GST Returns</CardTitle>
              <Badge variant="secondary" data-testid="text-return-count">
                {gstReturns?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search returns..."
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
                  {returnTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label.split(" ")[0]}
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
                    <TableHead>Return Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Taxable Value</TableHead>
                    <TableHead className="text-right">CGST</TableHead>
                    <TableHead className="text-right">SGST</TableHead>
                    <TableHead className="text-right">IGST</TableHead>
                    <TableHead className="text-right">Total Tax</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReturns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No GST returns found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReturns.map((gstReturn) => (
                      <TableRow key={gstReturn.id} data-testid={`row-return-${gstReturn.id}`}>
                        <TableCell>{getReturnTypeBadge(gstReturn.returnType)}</TableCell>
                        <TableCell className="font-medium" data-testid={`text-period-${gstReturn.id}`}>
                          {formatPeriod(gstReturn.returnPeriod)}
                        </TableCell>
                        <TableCell className="text-right font-mono" data-testid={`text-taxable-${gstReturn.id}`}>
                          {formatAmount(gstReturn.taxableValue)}
                        </TableCell>
                        <TableCell className="text-right font-mono" data-testid={`text-cgst-${gstReturn.id}`}>
                          {formatAmount(gstReturn.cgstAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono" data-testid={`text-sgst-${gstReturn.id}`}>
                          {formatAmount(gstReturn.sgstAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono" data-testid={`text-igst-${gstReturn.id}`}>
                          {formatAmount(gstReturn.igstAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium" data-testid={`text-total-tax-${gstReturn.id}`}>
                          {formatAmount(gstReturn.totalTaxAmount)}
                        </TableCell>
                        <TableCell>{getStatusBadge(gstReturn.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => viewDetails(gstReturn)}
                              data-testid={`button-view-${gstReturn.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {gstReturn.status === "DRAFT" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => markPrepared(gstReturn)}
                                disabled={statusMutation.isPending}
                                data-testid={`button-prepare-${gstReturn.id}`}
                              >
                                <CheckCircle2 className="mr-1 h-4 w-4" />
                                Prepare
                              </Button>
                            )}
                            {gstReturn.status === "PREPARED" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => markFiled(gstReturn)}
                                disabled={statusMutation.isPending}
                                data-testid={`button-file-${gstReturn.id}`}
                              >
                                <Send className="mr-1 h-4 w-4" />
                                Mark Filed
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
            <DialogTitle>Create GST Return</DialogTitle>
            <DialogDescription>
              Create a new GST return filing
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="returnType">Return Type *</Label>
                <Select
                  value={formData.returnType}
                  onValueChange={(value) => setFormData({ ...formData, returnType: value })}
                >
                  <SelectTrigger data-testid="select-return-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {returnTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="returnPeriod">Return Period *</Label>
                <Select
                  value={formData.returnPeriod}
                  onValueChange={(value) => setFormData({ ...formData, returnPeriod: value })}
                >
                  <SelectTrigger data-testid="select-return-period">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    {periodOptions.map((period) => (
                      <SelectItem key={period.value} value={period.value}>
                        {period.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="taxableValue">Taxable Value</Label>
              <Input
                id="taxableValue"
                type="number"
                value={formData.taxableValue}
                onChange={(e) => setFormData({ ...formData, taxableValue: e.target.value })}
                placeholder="0.00"
                data-testid="input-taxable-value"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cgstAmount">CGST Amount</Label>
                <Input
                  id="cgstAmount"
                  type="number"
                  value={formData.cgstAmount}
                  onChange={(e) => updateTaxAmount("cgstAmount", e.target.value)}
                  placeholder="0.00"
                  data-testid="input-cgst"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sgstAmount">SGST Amount</Label>
                <Input
                  id="sgstAmount"
                  type="number"
                  value={formData.sgstAmount}
                  onChange={(e) => updateTaxAmount("sgstAmount", e.target.value)}
                  placeholder="0.00"
                  data-testid="input-sgst"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="igstAmount">IGST Amount</Label>
                <Input
                  id="igstAmount"
                  type="number"
                  value={formData.igstAmount}
                  onChange={(e) => updateTaxAmount("igstAmount", e.target.value)}
                  placeholder="0.00"
                  data-testid="input-igst"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cessAmount">Cess Amount</Label>
                <Input
                  id="cessAmount"
                  type="number"
                  value={formData.cessAmount}
                  onChange={(e) => updateTaxAmount("cessAmount", e.target.value)}
                  placeholder="0.00"
                  data-testid="input-cess"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="totalTaxAmount">Total Tax Amount</Label>
              <Input
                id="totalTaxAmount"
                type="number"
                value={formData.totalTaxAmount}
                disabled
                className="font-bold"
                data-testid="input-total-tax"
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
              {createMutation.isPending ? "Creating..." : "Create Return"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>GST Return Details</DialogTitle>
            <DialogDescription>
              View GST return filing details
            </DialogDescription>
          </DialogHeader>
          {selectedReturn && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Return Type</Label>
                  <div className="mt-1">{getReturnTypeBadge(selectedReturn.returnType)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Period</Label>
                  <div className="mt-1 font-medium">{formatPeriod(selectedReturn.returnPeriod)}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedReturn.status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Taxable Value</Label>
                  <div className="mt-1 font-mono font-medium">{formatAmount(selectedReturn.taxableValue)}</div>
                </div>
              </div>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Tax Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">CGST</span>
                      <span className="font-mono">{formatAmount(selectedReturn.cgstAmount)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">SGST</span>
                      <span className="font-mono">{formatAmount(selectedReturn.sgstAmount)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">IGST</span>
                      <span className="font-mono">{formatAmount(selectedReturn.igstAmount)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Cess</span>
                      <span className="font-mono">{formatAmount(selectedReturn.cessAmount)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between py-4 mt-4 bg-muted/50 rounded px-4">
                    <span className="font-medium">Total Tax</span>
                    <span className="font-mono font-bold">{formatAmount(selectedReturn.totalTaxAmount)}</span>
                  </div>
                </CardContent>
              </Card>
              
              {selectedReturn.status === "FILED" && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Filing Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Filing Date</Label>
                        <div className="mt-1 font-medium">
                          {selectedReturn.filingDate ? format(new Date(selectedReturn.filingDate), "dd/MM/yyyy") : "-"}
                        </div>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Acknowledgement Number</Label>
                        <div className="mt-1 font-mono">{selectedReturn.acknowledgementNumber || "-"}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewOpen(false)} data-testid="button-close-view">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
