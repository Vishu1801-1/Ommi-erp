import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  Plus,
  Search,
  Pencil,
  FileText,
  AlertTriangle,
  Clock,
  Shield,
} from "lucide-react";
import type { VendorAmcContract, Equipment } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const contractTypeOptions = [
  { value: "AMC_COMPREHENSIVE", label: "AMC Comprehensive" },
  { value: "AMC_NON_COMPREHENSIVE", label: "AMC Non-Comprehensive" },
  { value: "ON_CALL", label: "On Call" },
  { value: "WARRANTY_SERVICE", label: "Warranty Service" },
];

const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptyContract = {
  equipmentId: "",
  vendorName: "",
  contractType: "AMC_COMPREHENSIVE",
  contractNumber: "",
  startDate: "",
  endDate: "",
  annualCost: "",
  coverageDetails: "",
  responseTimeSlaHours: "",
  contactPerson: "",
  contactPhone: "",
  contactEmail: "",
  renewalAlertDays: "30",
  policyDocumentUrl: "",
  status: "ACTIVE",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "ACTIVE":
      return <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">Active</Badge>;
    case "EXPIRED":
      return <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30">Expired</Badge>;
    case "CANCELLED":
      return <Badge className="bg-gray-500/15 text-gray-700 dark:text-gray-400 border-gray-500/30">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getContractTypeBadge(type: string | null) {
  switch (type) {
    case "AMC_COMPREHENSIVE":
      return <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400">Comprehensive</Badge>;
    case "AMC_NON_COMPREHENSIVE":
      return <Badge variant="outline" className="border-orange-500 text-orange-600 dark:text-orange-400">Non-Comprehensive</Badge>;
    case "ON_CALL":
      return <Badge variant="outline" className="border-purple-500 text-purple-600 dark:text-purple-400">On Call</Badge>;
    case "WARRANTY_SERVICE":
      return <Badge variant="outline" className="border-green-500 text-green-600 dark:text-green-400">Warranty Service</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function formatCurrency(value: string | null | undefined) {
  if (!value) return "-";
  const num = parseFloat(value);
  if (isNaN(num)) return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num);
}

function getDaysUntilExpiry(endDate: string | null | undefined): number | null {
  if (!endDate) return null;
  const end = new Date(endDate);
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function getExpiryIndicator(endDate: string | null | undefined) {
  const days = getDaysUntilExpiry(endDate);
  if (days === null) return null;
  if (days < 0) {
    return <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30">Expired {Math.abs(days)}d ago</Badge>;
  }
  if (days <= 30) {
    return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">Expires in {days}d</Badge>;
  }
  return null;
}

export default function VendorAmcPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<VendorAmcContract | null>(null);
  const [formData, setFormData] = useState(emptyContract);
  const { toast } = useToast();

  const { data: contracts = [], isLoading } = useQuery<VendorAmcContract[]>({
    queryKey: ["/api/cmms/vendor-amc"],
  });

  const { data: expiringContracts = [] } = useQuery<VendorAmcContract[]>({
    queryKey: ["/api/cmms/vendor-amc/expiring"],
  });

  const { data: equipmentList = [] } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/cmms/vendor-amc", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/vendor-amc"] });
      toast({ title: "Contract created successfully" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Failed to create contract", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/cmms/vendor-amc/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/vendor-amc"] });
      toast({ title: "Contract updated successfully" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Failed to update contract", description: err.message, variant: "destructive" });
    },
  });

  const handleOpenCreate = () => {
    setEditingContract(null);
    setFormData(emptyContract);
    setDialogOpen(true);
  };

  const handleOpenEdit = (contract: VendorAmcContract) => {
    setEditingContract(contract);
    setFormData({
      equipmentId: contract.equipmentId || "",
      vendorName: contract.vendorName || "",
      contractType: contract.contractType || "AMC_COMPREHENSIVE",
      contractNumber: contract.contractNumber || "",
      startDate: contract.startDate || "",
      endDate: contract.endDate || "",
      annualCost: contract.annualCost || "",
      coverageDetails: contract.coverageDetails || "",
      responseTimeSlaHours: contract.responseTimeSlaHours || "",
      contactPerson: contract.contactPerson || "",
      contactPhone: contract.contactPhone || "",
      contactEmail: contract.contactEmail || "",
      renewalAlertDays: String(contract.renewalAlertDays ?? "30"),
      policyDocumentUrl: contract.policyDocumentUrl || "",
      status: contract.status || "ACTIVE",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.equipmentId || !formData.vendorName || !formData.contractType) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    const payload = {
      ...formData,
      renewalAlertDays: formData.renewalAlertDays ? parseInt(formData.renewalAlertDays) : 30,
    };
    if (editingContract) {
      updateMutation.mutate({ id: editingContract.id, data: payload as any });
    } else {
      createMutation.mutate(payload as any);
    }
  };

  const getEquipmentName = (id: string) => {
    const eq = equipmentList.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.vendorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.contractNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getEquipmentName(c.equipmentId).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = contracts.filter((c) => c.status === "ACTIVE").length;
  const expiredCount = contracts.filter((c) => c.status === "EXPIRED").length;
  const expiringSoonCount = expiringContracts.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Vendor AMC Contracts</h1>
          <p className="text-sm text-muted-foreground">Manage annual maintenance contracts with vendors</p>
        </div>
        <Button onClick={handleOpenCreate} data-testid="button-create-contract">
          <Plus className="w-4 h-4 mr-2" />
          New Contract
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-green-500/10">
              <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-active-count">{activeCount}</p>
              <p className="text-xs text-muted-foreground">Active Contracts</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-amber-500/10">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-expiring-count">{expiringSoonCount}</p>
              <p className="text-xs text-muted-foreground">Expiring Soon</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-red-500/10">
              <Clock className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-expired-count">{expiredCount}</p>
              <p className="text-xs text-muted-foreground">Expired</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
          <div className="flex items-center gap-3 flex-wrap flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search vendor, contract, equipment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statusOptions.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredContracts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-empty-state">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No contracts found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Contract #</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Annual Cost</TableHead>
                  <TableHead>SLA (hrs)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContracts.map((contract) => (
                  <TableRow key={contract.id} data-testid={`row-contract-${contract.id}`}>
                    <TableCell className="font-medium" data-testid={`text-vendor-${contract.id}`}>
                      {contract.vendorName}
                      {contract.contactPerson && (
                        <span className="block text-xs text-muted-foreground">{contract.contactPerson}</span>
                      )}
                    </TableCell>
                    <TableCell data-testid={`text-equipment-${contract.id}`}>
                      {getEquipmentName(contract.equipmentId)}
                    </TableCell>
                    <TableCell>{getContractTypeBadge(contract.contractType)}</TableCell>
                    <TableCell>{contract.contractNumber || "-"}</TableCell>
                    <TableCell className="text-xs">
                      {contract.startDate || "-"} to {contract.endDate || "-"}
                    </TableCell>
                    <TableCell>{formatCurrency(contract.annualCost)}</TableCell>
                    <TableCell>{contract.responseTimeSlaHours || "-"}</TableCell>
                    <TableCell>{getStatusBadge(contract.status)}</TableCell>
                    <TableCell>{getExpiryIndicator(contract.endDate)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(contract)}
                        data-testid={`button-edit-${contract.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              {editingContract ? "Edit Contract" : "New AMC Contract"}
            </DialogTitle>
            <DialogDescription>
              {editingContract ? "Update contract details" : "Create a new vendor AMC contract"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Equipment *</Label>
              <Select value={formData.equipmentId} onValueChange={(v) => setFormData({ ...formData, equipmentId: v })}>
                <SelectTrigger data-testid="select-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipmentList.map((eq) => (
                    <SelectItem key={eq.id} value={eq.id}>
                      {eq.equipmentCode} - {eq.equipmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Vendor Name *</Label>
              <Input
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                data-testid="input-vendor-name"
              />
            </div>

            <div>
              <Label>Contract Type *</Label>
              <Select value={formData.contractType} onValueChange={(v) => setFormData({ ...formData, contractType: v })}>
                <SelectTrigger data-testid="select-contract-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contractTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Contract Number</Label>
              <Input
                value={formData.contractNumber}
                onChange={(e) => setFormData({ ...formData, contractNumber: e.target.value })}
                data-testid="input-contract-number"
              />
            </div>

            <div>
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                data-testid="input-start-date"
              />
            </div>

            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                data-testid="input-end-date"
              />
            </div>

            <div>
              <Label>Annual Cost (INR)</Label>
              <Input
                type="number"
                value={formData.annualCost}
                onChange={(e) => setFormData({ ...formData, annualCost: e.target.value })}
                data-testid="input-annual-cost"
              />
            </div>

            <div>
              <Label>Response Time SLA (hours)</Label>
              <Input
                type="number"
                value={formData.responseTimeSlaHours}
                onChange={(e) => setFormData({ ...formData, responseTimeSlaHours: e.target.value })}
                data-testid="input-sla-hours"
              />
            </div>

            <div>
              <Label>Contact Person</Label>
              <Input
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                data-testid="input-contact-person"
              />
            </div>

            <div>
              <Label>Contact Phone</Label>
              <Input
                value={formData.contactPhone}
                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                data-testid="input-contact-phone"
              />
            </div>

            <div>
              <Label>Contact Email</Label>
              <Input
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                data-testid="input-contact-email"
              />
            </div>

            <div>
              <Label>Renewal Alert (days before)</Label>
              <Input
                type="number"
                value={formData.renewalAlertDays}
                onChange={(e) => setFormData({ ...formData, renewalAlertDays: e.target.value })}
                data-testid="input-renewal-days"
              />
            </div>

            <div>
              <Label>Document URL</Label>
              <Input
                value={formData.policyDocumentUrl}
                onChange={(e) => setFormData({ ...formData, policyDocumentUrl: e.target.value })}
                placeholder="Link to contract document"
                data-testid="input-document-url"
              />
            </div>

            <div className="col-span-2">
              <Label>Coverage Details</Label>
              <Textarea
                value={formData.coverageDetails}
                onChange={(e) => setFormData({ ...formData, coverageDetails: e.target.value })}
                className="resize-none"
                rows={3}
                data-testid="input-coverage-details"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save"
            >
              {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : editingContract ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
