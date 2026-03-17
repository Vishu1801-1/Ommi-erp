import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Search,
  RefreshCw,
  Shield,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck,
  AlertTriangle,
  Lock,
  Filter,
} from "lucide-react";
import type { PermitToWork, Equipment, Employee } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";

type PermitStatus = "REQUESTED" | "APPROVED" | "ACTIVE" | "CLOSED" | "CANCELLED";
type PermitType = "HOT_WORK" | "CONFINED_SPACE" | "ELECTRICAL" | "HEIGHT_WORK" | "EXCAVATION";

const permitTypeConfig: Record<PermitType, { label: string; hazards: string; precautions: string }> = {
  HOT_WORK: {
    label: "Hot Work",
    hazards: "Fire hazard, sparks, molten metal splash, toxic fumes, burns, ignition of flammable materials",
    precautions: "Fire extinguisher on standby, fire watch for 30 min after work, remove flammable materials within 10m, use welding screens, ensure adequate ventilation, wear fire-resistant PPE",
  },
  CONFINED_SPACE: {
    label: "Confined Space",
    hazards: "Oxygen deficiency, toxic gas accumulation, engulfment, heat stress, restricted movement, poor visibility",
    precautions: "Gas testing before entry and continuous monitoring, standby person at entry, rescue equipment available, forced ventilation, emergency communication system, entry/exit log maintained",
  },
  ELECTRICAL: {
    label: "Electrical Work",
    hazards: "Electric shock, arc flash, electrocution, burns from short circuit, equipment damage",
    precautions: "LOTO mandatory, verify zero energy state, use insulated tools, wear arc flash PPE, maintain safe working distances, grounding of equipment",
  },
  HEIGHT_WORK: {
    label: "Height Work",
    hazards: "Fall from height, falling objects, unstable platform, adverse weather conditions, dizziness",
    precautions: "Full body harness with lanyard, guardrails and toe boards, safety nets where applicable, tool lanyards, barricade area below, weather check before work",
  },
  EXCAVATION: {
    label: "Excavation",
    hazards: "Cave-in, underground utility damage, flooding, falling into trench, equipment rollover",
    precautions: "Shoring or sloping of walls, utility location verified, barricades around excavation, dewatering plan, ladder access/egress every 7.5m, soil stability assessment",
  },
};

const statusConfig: Record<PermitStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  REQUESTED: { label: "Requested", variant: "secondary" },
  APPROVED: { label: "Approved", variant: "outline" },
  ACTIVE: { label: "Active", variant: "default" },
  CLOSED: { label: "Closed", variant: "secondary" },
  CANCELLED: { label: "Cancelled", variant: "destructive" },
};

function getInitialFormData() {
  return {
    equipmentId: "",
    permitType: "" as PermitType | "",
    workDescription: "",
    hazardsIdentified: "",
    precautionsRequired: "",
    lotoRequired: false,
    lotoPoints: "",
    validFrom: "",
    validUntil: "",
    requestDate: format(new Date(), "yyyy-MM-dd"),
  };
}

export default function PermitToWorkPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterType, setFilterType] = useState("ALL");
  const [formData, setFormData] = useState(getInitialFormData());

  const { data: permits = [], isLoading: loadingPermits } = useQuery<PermitToWork[]>({
    queryKey: ["/api/cmms/permits"],
  });

  const { data: equipmentList = [] } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/cmms/permits", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/permits"] });
      setShowDialog(false);
      setFormData(getInitialFormData());
      toast({ title: "Permit created", description: "Permit to work request submitted." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/permits/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/permits"] });
      toast({ title: "Permit updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handlePermitTypeChange = (val: string) => {
    const type = val as PermitType;
    const template = permitTypeConfig[type];
    setFormData((prev) => ({
      ...prev,
      permitType: type,
      hazardsIdentified: template?.hazards || "",
      precautionsRequired: template?.precautions || "",
      lotoRequired: type === "ELECTRICAL",
    }));
  };

  const handleCreate = () => {
    if (!formData.permitType || !formData.workDescription) {
      toast({ title: "Validation", description: "Permit type and work description are required.", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      ...formData,
      requestedBy: user?.id || null,
      validFrom: formData.validFrom ? new Date(formData.validFrom).toISOString() : null,
      validUntil: formData.validUntil ? new Date(formData.validUntil).toISOString() : null,
    });
  };

  const handleApprove = (permit: PermitToWork) => {
    updateMutation.mutate({
      id: permit.id,
      data: {
        status: "APPROVED",
        approvedBy: user?.id || null,
        approvalDate: format(new Date(), "yyyy-MM-dd"),
      },
    });
  };

  const handleActivate = (permit: PermitToWork) => {
    updateMutation.mutate({
      id: permit.id,
      data: { status: "ACTIVE" },
    });
  };

  const handleClose = (permit: PermitToWork) => {
    updateMutation.mutate({
      id: permit.id,
      data: {
        status: "CLOSED",
        workCompleted: true,
        areaCleared: true,
        closedBy: user?.id || null,
        closedDate: format(new Date(), "yyyy-MM-dd"),
      },
    });
  };

  const handleCancel = (permit: PermitToWork) => {
    updateMutation.mutate({
      id: permit.id,
      data: { status: "CANCELLED" },
    });
  };

  const getEquipmentName = (id: string | null) => {
    if (!id) return "-";
    const eq = equipmentList.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const getEmployeeName = (id: string | null) => {
    if (!id) return "-";
    const emp = employees.find((e) => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : id;
  };

  const filteredPermits = permits.filter((p) => {
    if (filterStatus !== "ALL" && p.status !== filterStatus) return false;
    if (filterType !== "ALL" && p.permitType !== filterType) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const eqName = getEquipmentName(p.equipmentId).toLowerCase();
      return (
        p.permitNumber?.toLowerCase().includes(term) ||
        p.workDescription?.toLowerCase().includes(term) ||
        eqName.includes(term)
      );
    }
    return true;
  });

  const activeCount = permits.filter((p) => p.status === "ACTIVE").length;
  const requestedCount = permits.filter((p) => p.status === "REQUESTED").length;
  const approvedCount = permits.filter((p) => p.status === "APPROVED").length;
  const closedCount = permits.filter((p) => p.status === "CLOSED").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Permit to Work</h1>
          <p className="text-sm text-muted-foreground">Manage work permits with approval workflow and LOTO controls</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/cmms/permits"] })}
            data-testid="button-refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={() => setShowDialog(true)} data-testid="button-create-permit">
            <Plus className="w-4 h-4 mr-2" />
            New Permit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-kpi-requested">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-amber-500/10">
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-requested-count">{requestedCount}</p>
              <p className="text-xs text-muted-foreground">Requested</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-approved">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-blue-500/10">
              <FileCheck className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-approved-count">{approvedCount}</p>
              <p className="text-xs text-muted-foreground">Approved</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-active">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-green-500/10">
              <Shield className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-active-count">{activeCount}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-kpi-closed">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-md bg-muted">
              <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold" data-testid="text-closed-count">{closedCount}</p>
              <p className="text-xs text-muted-foreground">Closed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search permits..."
                className="pl-8 w-60"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-36" data-testid="select-filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="REQUESTED">Requested</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40" data-testid="select-filter-type">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                {Object.entries(permitTypeConfig).map(([key, val]) => (
                  <SelectItem key={key} value={key}>{val.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loadingPermits ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredPermits.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground" data-testid="text-empty-state">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">No permits found</p>
              <p className="text-sm">Create a new permit to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Permit #</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>LOTO</TableHead>
                    <TableHead>Valid From</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPermits.map((permit) => {
                    const status = (permit.status || "REQUESTED") as PermitStatus;
                    const type = permit.permitType as PermitType;
                    const sc = statusConfig[status];
                    return (
                      <TableRow key={permit.id} data-testid={`row-permit-${permit.id}`}>
                        <TableCell className="font-mono text-sm" data-testid={`text-permit-number-${permit.id}`}>
                          {permit.permitNumber}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" data-testid={`badge-type-${permit.id}`}>
                            {permitTypeConfig[type]?.label || type}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[160px] truncate" data-testid={`text-equipment-${permit.id}`}>
                          {getEquipmentName(permit.equipmentId)}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate" data-testid={`text-desc-${permit.id}`}>
                          {permit.workDescription || "-"}
                        </TableCell>
                        <TableCell>
                          {permit.lotoRequired ? (
                            <Badge variant="destructive" className="gap-1" data-testid={`badge-loto-${permit.id}`}>
                              <Lock className="w-3 h-3" />
                              LOTO
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm" data-testid={`text-valid-from-${permit.id}`}>
                          {permit.validFrom ? format(new Date(permit.validFrom), "dd MMM yy HH:mm") : "-"}
                        </TableCell>
                        <TableCell className="text-sm" data-testid={`text-valid-until-${permit.id}`}>
                          {permit.validUntil ? format(new Date(permit.validUntil), "dd MMM yy HH:mm") : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={sc.variant} data-testid={`badge-status-${permit.id}`}>
                            {sc.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 flex-wrap">
                            {status === "REQUESTED" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => handleApprove(permit)}
                                  disabled={updateMutation.isPending}
                                  data-testid={`button-approve-${permit.id}`}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCancel(permit)}
                                  disabled={updateMutation.isPending}
                                  data-testid={`button-cancel-${permit.id}`}
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                            {status === "APPROVED" && (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleActivate(permit)}
                                disabled={updateMutation.isPending}
                                data-testid={`button-activate-${permit.id}`}
                              >
                                Activate
                              </Button>
                            )}
                            {status === "ACTIVE" && (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => handleClose(permit)}
                                disabled={updateMutation.isPending}
                                data-testid={`button-close-${permit.id}`}
                              >
                                Close
                              </Button>
                            )}
                          </div>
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

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">New Permit to Work</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Permit Type *</Label>
                <Select value={formData.permitType} onValueChange={handlePermitTypeChange}>
                  <SelectTrigger data-testid="select-permit-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(permitTypeConfig).map(([key, val]) => (
                      <SelectItem key={key} value={key}>{val.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Equipment</Label>
                <Select value={formData.equipmentId} onValueChange={(v) => setFormData((p) => ({ ...p, equipmentId: v }))}>
                  <SelectTrigger data-testid="select-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipmentList.map((eq) => (
                      <SelectItem key={eq.id} value={eq.id}>{eq.equipmentCode} - {eq.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Work Description *</Label>
              <Textarea
                value={formData.workDescription}
                onChange={(e) => setFormData((p) => ({ ...p, workDescription: e.target.value }))}
                placeholder="Describe the work to be performed..."
                data-testid="input-work-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Hazards Identified</Label>
              <Textarea
                value={formData.hazardsIdentified}
                onChange={(e) => setFormData((p) => ({ ...p, hazardsIdentified: e.target.value }))}
                placeholder="Auto-filled from permit type template..."
                className="min-h-[80px]"
                data-testid="input-hazards"
              />
              {formData.permitType && (
                <p className="text-xs text-muted-foreground">Pre-filled based on {permitTypeConfig[formData.permitType as PermitType]?.label} template</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Precautions Required</Label>
              <Textarea
                value={formData.precautionsRequired}
                onChange={(e) => setFormData((p) => ({ ...p, precautionsRequired: e.target.value }))}
                placeholder="Auto-filled from permit type template..."
                className="min-h-[80px]"
                data-testid="input-precautions"
              />
            </div>

            <div className="flex items-center gap-3 p-4 rounded-md border">
              <Switch
                checked={formData.lotoRequired}
                onCheckedChange={(v) => setFormData((p) => ({ ...p, lotoRequired: v }))}
                data-testid="switch-loto"
              />
              <div>
                <Label className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  LOTO Required (Lock Out / Tag Out)
                </Label>
                <p className="text-xs text-muted-foreground">Energy isolation required for this work</p>
              </div>
            </div>

            {formData.lotoRequired && (
              <div className="space-y-2 pl-4 border-l-2 border-destructive/30">
                <Label>LOTO Points</Label>
                <Textarea
                  value={formData.lotoPoints}
                  onChange={(e) => setFormData((p) => ({ ...p, lotoPoints: e.target.value }))}
                  placeholder="Describe energy isolation points (e.g., Main breaker Panel A, Hydraulic valve V-12, Pneumatic supply line P-3)..."
                  data-testid="input-loto-points"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Input
                  type="datetime-local"
                  value={formData.validFrom}
                  onChange={(e) => setFormData((p) => ({ ...p, validFrom: e.target.value }))}
                  data-testid="input-valid-from"
                />
              </div>
              <div className="space-y-2">
                <Label>Valid Until</Label>
                <Input
                  type="datetime-local"
                  value={formData.validUntil}
                  onChange={(e) => setFormData((p) => ({ ...p, validUntil: e.target.value }))}
                  data-testid="input-valid-until"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Request Date</Label>
              <Input
                type="date"
                value={formData.requestDate}
                onChange={(e) => setFormData((p) => ({ ...p, requestDate: e.target.value }))}
                data-testid="input-request-date"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setShowDialog(false)} data-testid="button-dialog-cancel">
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-dialog-submit">
              {createMutation.isPending ? "Submitting..." : "Submit Permit Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
