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
  FileWarning,
  CircleDollarSign,
  FileCheck,
  Clock,
} from "lucide-react";
import type { WarrantyClaim, Equipment } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const statusOptions = [
  { value: "FILED", label: "Filed" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "PARTIALLY_APPROVED", label: "Partially Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const emptyClaim = {
  equipmentId: "",
  claimNumber: "",
  claimDate: new Date().toISOString().split("T")[0],
  problemDescription: "",
  linkedWorkOrderId: "",
  manufacturer: "",
  claimAmount: "",
  status: "FILED",
  amountRecovered: "",
  resolutionDescription: "",
  resolutionDate: "",
  supportingDocumentsUrl: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "FILED":
      return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30">Filed</Badge>;
    case "UNDER_REVIEW":
      return <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30">Under Review</Badge>;
    case "APPROVED":
      return <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30">Approved</Badge>;
    case "PARTIALLY_APPROVED":
      return <Badge className="bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30">Partially Approved</Badge>;
    case "REJECTED":
      return <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function formatCurrency(value: string | null | undefined) {
  if (!value) return "-";
  const num = parseFloat(value);
  if (isNaN(num)) return "-";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num);
}

export default function WarrantyClaimsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClaim, setEditingClaim] = useState<WarrantyClaim | null>(null);
  const [formData, setFormData] = useState(emptyClaim);
  const { toast } = useToast();

  const { data: claims = [], isLoading } = useQuery<WarrantyClaim[]>({
    queryKey: ["/api/cmms/warranty-claims"],
  });

  const { data: equipmentList = [] } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/cmms/warranty-claims", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/warranty-claims"] });
      toast({ title: "Warranty claim created successfully" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Failed to create claim", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      const res = await apiRequest("PATCH", `/api/cmms/warranty-claims/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/warranty-claims"] });
      toast({ title: "Claim updated successfully" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Failed to update claim", description: err.message, variant: "destructive" });
    },
  });

  const handleOpenCreate = () => {
    setEditingClaim(null);
    setFormData(emptyClaim);
    setDialogOpen(true);
  };

  const handleOpenEdit = (claim: WarrantyClaim) => {
    setEditingClaim(claim);
    const eq = equipmentList.find((e) => e.id === claim.equipmentId);
    setFormData({
      equipmentId: claim.equipmentId || "",
      claimNumber: claim.claimNumber || "",
      claimDate: claim.claimDate || "",
      problemDescription: claim.problemDescription || "",
      linkedWorkOrderId: claim.linkedWorkOrderId || "",
      manufacturer: claim.manufacturer || (eq?.manufacturer || ""),
      claimAmount: claim.claimAmount || "",
      status: claim.status || "FILED",
      amountRecovered: claim.amountRecovered || "",
      resolutionDescription: claim.resolutionDescription || "",
      resolutionDate: claim.resolutionDate || "",
      supportingDocumentsUrl: claim.supportingDocumentsUrl || "",
    });
    setDialogOpen(true);
  };

  const handleEquipmentChange = (eqId: string) => {
    const eq = equipmentList.find((e) => e.id === eqId);
    setFormData({
      ...formData,
      equipmentId: eqId,
      manufacturer: eq?.manufacturer || formData.manufacturer,
    });
  };

  const handleSubmit = () => {
    if (!formData.equipmentId || !formData.claimDate) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    const payload = { ...formData };
    if (!payload.linkedWorkOrderId) {
      (payload as any).linkedWorkOrderId = null;
    }
    if (editingClaim) {
      updateMutation.mutate({ id: editingClaim.id, data: payload as any });
    } else {
      createMutation.mutate(payload as any);
    }
  };

  const getEquipmentName = (id: string) => {
    const eq = equipmentList.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const filteredClaims = claims.filter((c) => {
    const matchesSearch =
      !searchQuery ||
      c.claimNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.manufacturer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.problemDescription?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getEquipmentName(c.equipmentId).toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalClaimed = claims.reduce((sum, c) => sum + (parseFloat(c.claimAmount || "0") || 0), 0);
  const totalRecovered = claims.reduce((sum, c) => sum + (parseFloat(c.amountRecovered || "0") || 0), 0);
  const openClaimsCount = claims.filter((c) => c.status === "FILED" || c.status === "UNDER_REVIEW").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Warranty Claims</h1>
          <p className="text-sm text-muted-foreground">Track warranty claims and amount recovery</p>
        </div>
        <Button onClick={handleOpenCreate} data-testid="button-create-claim">
          <Plus className="w-4 h-4 mr-2" />
          New Claim
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-blue-500/10">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-open-claims">{openClaimsCount}</p>
              <p className="text-xs text-muted-foreground">Open Claims</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-amber-500/10">
              <CircleDollarSign className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-total-claimed">{formatCurrency(String(totalClaimed))}</p>
              <p className="text-xs text-muted-foreground">Total Claimed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-green-500/10">
              <FileCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-total-recovered">{formatCurrency(String(totalRecovered))}</p>
              <p className="text-xs text-muted-foreground">Total Recovered</p>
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
                placeholder="Search claim, manufacturer, equipment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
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
          ) : filteredClaims.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-empty-state">
              <FileWarning className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No warranty claims found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Claim #</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Manufacturer</TableHead>
                  <TableHead>Claim Date</TableHead>
                  <TableHead>Problem</TableHead>
                  <TableHead>Amount Claimed</TableHead>
                  <TableHead>Amount Recovered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClaims.map((claim) => (
                  <TableRow key={claim.id} data-testid={`row-claim-${claim.id}`}>
                    <TableCell className="font-medium" data-testid={`text-claim-number-${claim.id}`}>
                      {claim.claimNumber || "-"}
                    </TableCell>
                    <TableCell data-testid={`text-equipment-${claim.id}`}>
                      {getEquipmentName(claim.equipmentId)}
                    </TableCell>
                    <TableCell>{claim.manufacturer || "-"}</TableCell>
                    <TableCell>{claim.claimDate || "-"}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={claim.problemDescription || ""}>
                      {claim.problemDescription || "-"}
                    </TableCell>
                    <TableCell>{formatCurrency(claim.claimAmount)}</TableCell>
                    <TableCell>{formatCurrency(claim.amountRecovered)}</TableCell>
                    <TableCell>{getStatusBadge(claim.status)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(claim)}
                        data-testid={`button-edit-${claim.id}`}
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
              {editingClaim ? "Edit Warranty Claim" : "New Warranty Claim"}
            </DialogTitle>
            <DialogDescription>
              {editingClaim ? "Update claim details and track recovery" : "File a new warranty claim for equipment"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Equipment *</Label>
              <Select value={formData.equipmentId} onValueChange={handleEquipmentChange}>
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
              <Label>Claim Number</Label>
              <Input
                value={formData.claimNumber}
                onChange={(e) => setFormData({ ...formData, claimNumber: e.target.value })}
                data-testid="input-claim-number"
              />
            </div>

            <div>
              <Label>Claim Date *</Label>
              <Input
                type="date"
                value={formData.claimDate}
                onChange={(e) => setFormData({ ...formData, claimDate: e.target.value })}
                data-testid="input-claim-date"
              />
            </div>

            <div>
              <Label>Manufacturer</Label>
              <Input
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                placeholder="Auto-filled from equipment"
                data-testid="input-manufacturer"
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
              <Label>Amount Claimed (INR)</Label>
              <Input
                type="number"
                value={formData.claimAmount}
                onChange={(e) => setFormData({ ...formData, claimAmount: e.target.value })}
                data-testid="input-claim-amount"
              />
            </div>

            <div>
              <Label>Amount Recovered (INR)</Label>
              <Input
                type="number"
                value={formData.amountRecovered}
                onChange={(e) => setFormData({ ...formData, amountRecovered: e.target.value })}
                data-testid="input-amount-recovered"
              />
            </div>

            <div>
              <Label>Linked Work Order ID</Label>
              <Input
                value={formData.linkedWorkOrderId}
                onChange={(e) => setFormData({ ...formData, linkedWorkOrderId: e.target.value })}
                placeholder="Optional"
                data-testid="input-work-order-id"
              />
            </div>

            <div>
              <Label>Resolution Date</Label>
              <Input
                type="date"
                value={formData.resolutionDate}
                onChange={(e) => setFormData({ ...formData, resolutionDate: e.target.value })}
                data-testid="input-resolution-date"
              />
            </div>

            <div className="col-span-2">
              <Label>Problem Description</Label>
              <Textarea
                value={formData.problemDescription}
                onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
                className="resize-none"
                rows={3}
                data-testid="input-problem-description"
              />
            </div>

            <div className="col-span-2">
              <Label>Resolution Description</Label>
              <Textarea
                value={formData.resolutionDescription}
                onChange={(e) => setFormData({ ...formData, resolutionDescription: e.target.value })}
                className="resize-none"
                rows={2}
                data-testid="input-resolution-description"
              />
            </div>

            <div className="col-span-2">
              <Label>Supporting Documents URL</Label>
              <Input
                value={formData.supportingDocumentsUrl}
                onChange={(e) => setFormData({ ...formData, supportingDocumentsUrl: e.target.value })}
                placeholder="Link to supporting documents"
                data-testid="input-documents-url"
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
              {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : editingClaim ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
