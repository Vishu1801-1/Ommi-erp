import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Plus,
  Search,
  RefreshCw,
  Edit,
  BookOpen,
  ChevronRight,
  FolderOpen,
  File,
} from "lucide-react";
import type { ChartOfAccount } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const accountTypes = [
  { value: "ALL", label: "All Types" },
  { value: "ASSET", label: "Asset" },
  { value: "LIABILITY", label: "Liability" },
  { value: "EQUITY", label: "Equity" },
  { value: "REVENUE", label: "Revenue" },
  { value: "EXPENSE", label: "Expense" },
];

const emptyAccount = {
  accountCode: "",
  accountName: "",
  accountType: "",
  parentAccountId: "",
  currency: "INR",
  description: "",
  isGroup: false,
};

function getTypeBadge(type: string | null) {
  switch (type) {
    case "ASSET":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`type-${type}`}>Asset</Badge>;
    case "LIABILITY":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid={`type-${type}`}>Liability</Badge>;
    case "EQUITY":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`type-${type}`}>Equity</Badge>;
    case "REVENUE":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`type-${type}`}>Revenue</Badge>;
    case "EXPENSE":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`type-${type}`}>Expense</Badge>;
    default:
      return <Badge variant="outline" data-testid={`type-${type}`}>{type}</Badge>;
  }
}

function buildAccountTree(accounts: ChartOfAccount[]): ChartOfAccount[] {
  const accountMap = new Map<string, ChartOfAccount & { children?: ChartOfAccount[] }>();
  const roots: (ChartOfAccount & { children?: ChartOfAccount[] })[] = [];
  
  accounts.forEach(account => {
    accountMap.set(account.id, { ...account, children: [] });
  });
  
  accounts.forEach(account => {
    const node = accountMap.get(account.id)!;
    if (account.parentAccountId && accountMap.has(account.parentAccountId)) {
      accountMap.get(account.parentAccountId)!.children!.push(node);
    } else {
      roots.push(node);
    }
  });
  
  function flatten(nodes: (ChartOfAccount & { children?: ChartOfAccount[] })[]): ChartOfAccount[] {
    const result: ChartOfAccount[] = [];
    nodes.forEach(node => {
      result.push(node);
      if (node.children && node.children.length > 0) {
        result.push(...flatten(node.children));
      }
    });
    return result;
  }
  
  return flatten(roots);
}

export default function ChartOfAccountsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formData, setFormData] = useState(emptyAccount);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: accounts, isLoading, refetch } = useQuery<ChartOfAccount[]>({
    queryKey: ["/api/finance/chart-of-accounts"],
  });

  const groupAccounts = accounts?.filter(a => a.isGroup) || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyAccount) => {
      const payload = {
        ...data,
        parentAccountId: data.parentAccountId || null,
        isGroup: data.isGroup,
      };
      const res = await apiRequest("POST", "/api/finance/chart-of-accounts", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/chart-of-accounts"] });
      setIsCreateOpen(false);
      setFormData(emptyAccount);
      toast({ title: "Account created", description: "The account has been created successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create account", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyAccount }) => {
      const payload = {
        ...data,
        parentAccountId: data.parentAccountId || null,
        isGroup: data.isGroup,
      };
      const res = await apiRequest("PUT", `/api/finance/chart-of-accounts/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finance/chart-of-accounts"] });
      setIsEditOpen(false);
      setFormData(emptyAccount);
      setEditingId(null);
      toast({ title: "Account updated", description: "The account has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update account", variant: "destructive" });
    },
  });

  const handleCreate = () => {
    if (!formData.accountCode || !formData.accountName || !formData.accountType) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!editingId) return;
    if (!formData.accountCode || !formData.accountName || !formData.accountType) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    updateMutation.mutate({ id: editingId, data: formData });
  };

  const openEdit = (account: ChartOfAccount) => {
    if (account.isSystemAccount) {
      toast({ title: "Cannot Edit", description: "System accounts cannot be modified.", variant: "destructive" });
      return;
    }
    setEditingId(account.id);
    setFormData({
      accountCode: account.accountCode,
      accountName: account.accountName,
      accountType: account.accountType,
      parentAccountId: account.parentAccountId || "",
      currency: account.currency || "INR",
      description: account.description || "",
      isGroup: account.isGroup || false,
    });
    setIsEditOpen(true);
  };

  const sortedAccounts = accounts ? buildAccountTree(accounts) : [];

  const filteredAccounts = sortedAccounts.filter(account => {
    const matchesSearch = 
      account.accountCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.accountName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "ALL" || account.accountType === typeFilter;
    return matchesSearch && matchesType;
  });

  const renderFormContent = () => (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountCode">Account Code *</Label>
          <Input
            id="accountCode"
            value={formData.accountCode}
            onChange={(e) => setFormData({ ...formData, accountCode: e.target.value })}
            placeholder="e.g., 1001"
            data-testid="input-account-code"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accountName">Account Name *</Label>
          <Input
            id="accountName"
            value={formData.accountName}
            onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
            placeholder="e.g., Cash in Hand"
            data-testid="input-account-name"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountType">Account Type *</Label>
          <Select
            value={formData.accountType}
            onValueChange={(value) => setFormData({ ...formData, accountType: value })}
          >
            <SelectTrigger data-testid="select-account-type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {accountTypes.filter(t => t.value !== "ALL").map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="parentAccountId">Parent Account</Label>
          <Select
            value={formData.parentAccountId || "_none"}
            onValueChange={(value) => setFormData({ ...formData, parentAccountId: value === "_none" ? "" : value })}
          >
            <SelectTrigger data-testid="select-parent-account">
              <SelectValue placeholder="None (Top Level)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="_none">None (Top Level)</SelectItem>
              {groupAccounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.accountCode} - {account.accountName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select
            value={formData.currency}
            onValueChange={(value) => setFormData({ ...formData, currency: value })}
          >
            <SelectTrigger data-testid="select-currency">
              <SelectValue placeholder="Select currency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">INR - Indian Rupee</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
              <SelectItem value="GBP">GBP - British Pound</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 flex items-end">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isGroup"
              checked={formData.isGroup}
              onCheckedChange={(checked) => setFormData({ ...formData, isGroup: checked === true })}
              data-testid="checkbox-is-group"
            />
            <Label htmlFor="isGroup" className="text-sm font-medium leading-none cursor-pointer">
              Is Group Account (Can have sub-accounts)
            </Label>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter description"
          rows={2}
          data-testid="textarea-description"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Chart of Accounts</h1>
          <p className="text-muted-foreground">Manage your financial accounts hierarchy</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-account">
          <Plus className="mr-2 h-4 w-4" />
          Create Account
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Accounts</CardTitle>
              <Badge variant="secondary" data-testid="text-account-count">
                {accounts?.length || 0}
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search accounts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-full sm:w-64"
                  data-testid="input-search"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-40" data-testid="select-type-filter">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  {accountTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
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
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Account Code</TableHead>
                    <TableHead>Account Name</TableHead>
                    <TableHead className="w-[120px]">Type</TableHead>
                    <TableHead className="w-[100px]">Currency</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAccounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No accounts found. Create your first account to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAccounts.map((account) => (
                      <TableRow key={account.id} data-testid={`row-account-${account.id}`}>
                        <TableCell className="font-mono">
                          <div className="flex items-center gap-1" style={{ paddingLeft: `${((account.level || 1) - 1) * 20}px` }}>
                            {account.isGroup ? (
                              <FolderOpen className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <File className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span data-testid={`text-account-code-${account.id}`}>{account.accountCode}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span data-testid={`text-account-name-${account.id}`}>{account.accountName}</span>
                          {account.isSystemAccount && (
                            <Badge variant="outline" className="ml-2 text-xs">System</Badge>
                          )}
                        </TableCell>
                        <TableCell>{getTypeBadge(account.accountType)}</TableCell>
                        <TableCell>
                          <span className="text-muted-foreground" data-testid={`text-currency-${account.id}`}>
                            {account.currency || "INR"}
                          </span>
                        </TableCell>
                        <TableCell>
                          {account.isActive ? (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-active-${account.id}`}>
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary" data-testid={`status-inactive-${account.id}`}>Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(account)}
                            disabled={account.isSystemAccount}
                            data-testid={`button-edit-${account.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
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
            <DialogTitle>Create Account</DialogTitle>
            <DialogDescription>
              Add a new account to the chart of accounts
            </DialogDescription>
          </DialogHeader>
          {renderFormContent()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel-create">
              Cancel
            </Button>
            <Button 
              onClick={handleCreate} 
              disabled={createMutation.isPending}
              data-testid="button-submit-create"
            >
              {createMutation.isPending ? "Creating..." : "Create Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
            <DialogDescription>
              Modify the account details
            </DialogDescription>
          </DialogHeader>
          {renderFormContent()}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-cancel-edit">
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate} 
              disabled={updateMutation.isPending}
              data-testid="button-submit-edit"
            >
              {updateMutation.isPending ? "Updating..." : "Update Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
