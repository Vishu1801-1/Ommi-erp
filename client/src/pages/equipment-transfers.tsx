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
  ArrowRightLeft,
  MapPin,
  Calendar,
  Filter,
} from "lucide-react";
import type { EquipmentTransfer, Equipment, Plant, Employee } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const reasonOptions = [
  { value: "RELOCATION", label: "Relocation" },
  { value: "LOAN", label: "Loan" },
  { value: "SENT_FOR_REPAIR", label: "Sent for Repair" },
  { value: "LAYOUT_CHANGE", label: "Layout Change" },
  { value: "OTHER", label: "Other" },
];

function getReasonBadge(reason: string | null) {
  switch (reason) {
    case "RELOCATION":
      return <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" data-testid="badge-reason-relocation">Relocation</Badge>;
    case "LOAN":
      return <Badge className="bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30" data-testid="badge-reason-loan">Loan</Badge>;
    case "SENT_FOR_REPAIR":
      return <Badge className="bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30" data-testid="badge-reason-repair">Sent for Repair</Badge>;
    case "LAYOUT_CHANGE":
      return <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30" data-testid="badge-reason-layout">Layout Change</Badge>;
    case "OTHER":
      return <Badge variant="outline" data-testid="badge-reason-other">Other</Badge>;
    default:
      return <Badge variant="outline">{reason || "N/A"}</Badge>;
  }
}

const emptyTransfer = {
  equipmentId: "",
  fromPlant: "",
  fromWorkCenter: "",
  toPlant: "",
  toWorkCenter: "",
  transferDate: new Date().toISOString().split("T")[0],
  reason: "RELOCATION",
  authorizedBy: "",
  remarks: "",
};

export default function EquipmentTransfersPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterEquipment, setFilterEquipment] = useState("");
  const [filterReason, setFilterReason] = useState("");
  const [formData, setFormData] = useState({ ...emptyTransfer });
  const { toast } = useToast();

  const { data: transfers, isLoading: transfersLoading } = useQuery<EquipmentTransfer[]>({
    queryKey: ["/api/cmms/equipment-transfers"],
  });

  const { data: equipmentList, isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/cmms/equipment-transfers", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/equipment"] });
      setDialogOpen(false);
      setFormData({ ...emptyTransfer });
      toast({ title: "Transfer Created", description: "Equipment transfer has been recorded and equipment location updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleEquipmentSelect = (equipmentId: string) => {
    const eq = equipmentList?.find((e) => e.id === equipmentId);
    if (eq) {
      const plantName = plants?.find((p) => p.id === eq.plantId)?.plantName || eq.plantId || "";
      setFormData((prev) => ({
        ...prev,
        equipmentId,
        fromPlant: plantName,
        fromWorkCenter: eq.workCenterId || "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, equipmentId }));
    }
  };

  const handleSubmit = () => {
    if (!formData.equipmentId || !formData.transferDate || !formData.toPlant) {
      toast({ title: "Validation Error", description: "Equipment, transfer date, and destination plant are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  };

  const getEquipmentName = (id: string | null) => {
    if (!id) return "N/A";
    const eq = equipmentList?.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const getEmployeeName = (id: string | null) => {
    if (!id) return "N/A";
    const emp = employees?.find((e) => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : id;
  };

  const filteredTransfers = transfers?.filter((t) => {
    if (filterEquipment && t.equipmentId !== filterEquipment) return false;
    if (filterReason && t.reason !== filterReason) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const eqName = getEquipmentName(t.equipmentId).toLowerCase();
      return (
        eqName.includes(query) ||
        (t.fromPlant?.toLowerCase() || "").includes(query) ||
        (t.toPlant?.toLowerCase() || "").includes(query) ||
        (t.fromWorkCenter?.toLowerCase() || "").includes(query) ||
        (t.toWorkCenter?.toLowerCase() || "").includes(query) ||
        (t.remarks?.toLowerCase() || "").includes(query)
      );
    }
    return true;
  }) || [];

  const sortedTransfers = [...filteredTransfers].sort((a, b) => {
    const dateA = a.transferDate ? new Date(a.transferDate).getTime() : 0;
    const dateB = b.transferDate ? new Date(b.transferDate).getTime() : 0;
    return dateB - dateA;
  });

  if (transfersLoading || equipmentLoading) {
    return (
      <div className="space-y-4" data-testid="loading-transfers">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Equipment Transfers</h1>
          <p className="text-sm text-muted-foreground">Track equipment relocations, loans, and movements across plants and work centers</p>
        </div>
        <Button onClick={() => { setFormData({ ...emptyTransfer }); setDialogOpen(true); }} data-testid="button-create-transfer">
          <Plus className="w-4 h-4 mr-2" />
          New Transfer
        </Button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search transfers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
        <Select value={filterEquipment} onValueChange={setFilterEquipment}>
          <SelectTrigger className="w-[220px]" data-testid="select-filter-equipment">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="All Equipment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Equipment</SelectItem>
            {equipmentList?.map((eq) => (
              <SelectItem key={eq.id} value={eq.id}>{eq.equipmentCode} - {eq.equipmentName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterReason} onValueChange={setFilterReason}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-reason">
            <SelectValue placeholder="All Reasons" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reasons</SelectItem>
            {reasonOptions.map((r) => (
              <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <span className="text-sm font-medium text-muted-foreground">Total Transfers</span>
            <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold" data-testid="text-total-transfers">{transfers?.length || 0}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <span className="text-sm font-medium text-muted-foreground">This Month</span>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold" data-testid="text-month-transfers">
              {transfers?.filter((t) => {
                if (!t.transferDate) return false;
                const d = new Date(t.transferDate);
                const now = new Date();
                return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
              }).length || 0}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <span className="text-sm font-medium text-muted-foreground">Unique Equipment Moved</span>
            <MapPin className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold" data-testid="text-unique-equipment">
              {new Set(transfers?.map((t) => t.equipmentId)).size || 0}
            </span>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Equipment</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Authorized By</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTransfers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground" data-testid="text-no-transfers">
                    No transfers found
                  </TableCell>
                </TableRow>
              ) : (
                sortedTransfers.map((transfer) => (
                  <TableRow key={transfer.id} data-testid={`row-transfer-${transfer.id}`}>
                    <TableCell className="whitespace-nowrap" data-testid={`text-date-${transfer.id}`}>
                      {transfer.transferDate ? new Date(transfer.transferDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "N/A"}
                    </TableCell>
                    <TableCell data-testid={`text-equipment-${transfer.id}`}>
                      <span className="font-medium">{getEquipmentName(transfer.equipmentId)}</span>
                    </TableCell>
                    <TableCell data-testid={`text-from-${transfer.id}`}>
                      <div className="text-sm">
                        <div>{transfer.fromPlant || "N/A"}</div>
                        {transfer.fromWorkCenter && (
                          <div className="text-muted-foreground text-xs">{transfer.fromWorkCenter}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell data-testid={`text-to-${transfer.id}`}>
                      <div className="text-sm">
                        <div>{transfer.toPlant || "N/A"}</div>
                        {transfer.toWorkCenter && (
                          <div className="text-muted-foreground text-xs">{transfer.toWorkCenter}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getReasonBadge(transfer.reason)}</TableCell>
                    <TableCell className="text-sm" data-testid={`text-auth-${transfer.id}`}>
                      {getEmployeeName(transfer.authorizedBy)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate" data-testid={`text-remarks-${transfer.id}`}>
                      {transfer.remarks || "-"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Equipment Transfer</DialogTitle>
            <DialogDescription>Record an equipment relocation or movement between plants/work centers</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Equipment *</Label>
              <Select value={formData.equipmentId} onValueChange={handleEquipmentSelect}>
                <SelectTrigger data-testid="select-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipmentList?.map((eq) => (
                    <SelectItem key={eq.id} value={eq.id}>{eq.equipmentCode} - {eq.equipmentName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From Plant</Label>
                <Input
                  value={formData.fromPlant}
                  readOnly
                  className="bg-muted/50"
                  data-testid="input-from-plant"
                />
              </div>
              <div className="space-y-2">
                <Label>From Work Center</Label>
                <Input
                  value={formData.fromWorkCenter}
                  readOnly
                  className="bg-muted/50"
                  data-testid="input-from-wc"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>To Plant *</Label>
                <Select value={formData.toPlant} onValueChange={(v) => setFormData((prev) => ({ ...prev, toPlant: v }))}>
                  <SelectTrigger data-testid="select-to-plant">
                    <SelectValue placeholder="Select plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map((p) => (
                      <SelectItem key={p.id} value={p.plantName}>{p.plantName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>To Work Center</Label>
                <Input
                  value={formData.toWorkCenter}
                  onChange={(e) => setFormData((prev) => ({ ...prev, toWorkCenter: e.target.value }))}
                  placeholder="Enter work center"
                  data-testid="input-to-wc"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Transfer Date *</Label>
                <Input
                  type="date"
                  value={formData.transferDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, transferDate: e.target.value }))}
                  data-testid="input-transfer-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Select value={formData.reason} onValueChange={(v) => setFormData((prev) => ({ ...prev, reason: v }))}>
                  <SelectTrigger data-testid="select-reason">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {reasonOptions.map((r) => (
                      <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Authorized By</Label>
              <Select value={formData.authorizedBy} onValueChange={(v) => setFormData((prev) => ({ ...prev, authorizedBy: v }))}>
                <SelectTrigger data-testid="select-authorized-by">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={formData.remarks}
                onChange={(e) => setFormData((prev) => ({ ...prev, remarks: e.target.value }))}
                placeholder="Additional notes about this transfer"
                data-testid="input-remarks"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending} data-testid="button-submit-transfer">
              {createMutation.isPending ? "Creating..." : "Create Transfer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
