import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Search,
  Pencil,
  Shield,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
} from "lucide-react";
import type {
  Equipment,
  EquipmentInsurance,
  StatutoryCertificate,
  SafetyInspection,
} from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO, differenceInDays, isAfter, isBefore } from "date-fns";

const coverageTypes = [
  { value: "COMPREHENSIVE", label: "Comprehensive" },
  { value: "FIRE", label: "Fire" },
  { value: "BREAKDOWN", label: "Breakdown" },
  { value: "ALL_RISK", label: "All Risk" },
];

const premiumFrequencies = [
  { value: "ANNUAL", label: "Annual" },
  { value: "HALF_YEARLY", label: "Half Yearly" },
  { value: "QUARTERLY", label: "Quarterly" },
];

const insuranceStatuses = [
  { value: "ACTIVE", label: "Active" },
  { value: "EXPIRED", label: "Expired" },
  { value: "UNDER_CLAIM", label: "Under Claim" },
];

const certificateTypes = [
  { value: "BOILER_INSPECTION", label: "Boiler Inspection" },
  { value: "PRESSURE_VESSEL", label: "Pressure Vessel" },
  { value: "ELECTRICAL_SAFETY", label: "Electrical Safety" },
  { value: "LIFTING_EQUIPMENT", label: "Lifting Equipment" },
  { value: "POLLUTION_CONTROL", label: "Pollution Control" },
  { value: "FACTORY_INSPECTOR", label: "Factory Inspector" },
];

const certStatuses = [
  { value: "VALID", label: "Valid" },
  { value: "EXPIRED", label: "Expired" },
  { value: "PENDING_RENEWAL", label: "Pending Renewal" },
];

const certResults = [
  { value: "APPROVED", label: "Approved" },
  { value: "CONDITIONAL", label: "Conditional" },
  { value: "REJECTED", label: "Rejected" },
];

const inspectionTypes = [
  { value: "SAFETY_AUDIT", label: "Safety Audit" },
  { value: "RISK_ASSESSMENT", label: "Risk Assessment" },
  { value: "LOTO_VERIFICATION", label: "LOTO Verification" },
  { value: "FIRE_SAFETY_CHECK", label: "Fire Safety Check" },
];

const inspectionResults = [
  { value: "PASS", label: "Pass" },
  { value: "FAIL", label: "Fail" },
  { value: "CONDITIONAL", label: "Conditional" },
];

function getAutoStatus(validUntil: string | null): string {
  if (!validUntil) return "VALID";
  const now = new Date();
  const expiry = parseISO(validUntil);
  if (isBefore(expiry, now)) return "EXPIRED";
  if (differenceInDays(expiry, now) <= 30) return "PENDING_RENEWAL";
  return "VALID";
}

function getInsuranceAutoStatus(policyEndDate: string | null): string {
  if (!policyEndDate) return "ACTIVE";
  const now = new Date();
  const expiry = parseISO(policyEndDate);
  if (isBefore(expiry, now)) return "EXPIRED";
  return "ACTIVE";
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status) return null;
  const variant =
    status === "ACTIVE" || status === "VALID" || status === "PASS" || status === "APPROVED"
      ? "default"
      : status === "EXPIRED" || status === "FAIL" || status === "REJECTED"
        ? "destructive"
        : "secondary";
  return (
    <Badge variant={variant} data-testid={`badge-status-${status}`}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

function DashboardSummary({
  insurance,
  certificates,
  inspections,
  equipmentMap,
}: {
  insurance: EquipmentInsurance[];
  certificates: StatutoryCertificate[];
  inspections: SafetyInspection[];
  equipmentMap: Map<string, Equipment>;
}) {
  const now = new Date();

  const expiringInsurance = insurance.filter((i) => {
    if (!i.policyEndDate) return false;
    const expiry = parseISO(i.policyEndDate);
    return differenceInDays(expiry, now) <= 30 && isAfter(expiry, now);
  }).length;

  const expiredInsurance = insurance.filter((i) => {
    if (!i.policyEndDate) return false;
    return isBefore(parseISO(i.policyEndDate), now);
  }).length;

  const overdueCerts = certificates.filter((c) => {
    if (!c.validUntil) return false;
    return isBefore(parseISO(c.validUntil), now);
  }).length;

  const expiringCerts = certificates.filter((c) => {
    if (!c.validUntil) return false;
    const expiry = parseISO(c.validUntil);
    return differenceInDays(expiry, now) <= 30 && isAfter(expiry, now);
  }).length;

  const upcomingInspections = inspections.filter((i) => {
    if (!i.nextDueDate) return false;
    const due = parseISO(i.nextDueDate);
    return differenceInDays(due, now) <= 30 && isAfter(due, now);
  }).length;

  const overdueInspections = inspections.filter((i) => {
    if (!i.nextDueDate) return false;
    return isBefore(parseISO(i.nextDueDate), now);
  }).length;

  const cards = [
    {
      label: "Expiring Insurance",
      value: expiringInsurance,
      icon: AlertTriangle,
      color: expiringInsurance > 0 ? "text-amber-500" : "text-muted-foreground",
    },
    {
      label: "Expired Insurance",
      value: expiredInsurance,
      icon: XCircle,
      color: expiredInsurance > 0 ? "text-destructive" : "text-muted-foreground",
    },
    {
      label: "Overdue Certificates",
      value: overdueCerts,
      icon: XCircle,
      color: overdueCerts > 0 ? "text-destructive" : "text-muted-foreground",
    },
    {
      label: "Expiring Certificates",
      value: expiringCerts,
      icon: Clock,
      color: expiringCerts > 0 ? "text-amber-500" : "text-muted-foreground",
    },
    {
      label: "Upcoming Inspections",
      value: upcomingInspections,
      icon: Clock,
      color: upcomingInspections > 0 ? "text-amber-500" : "text-muted-foreground",
    },
    {
      label: "Overdue Inspections",
      value: overdueInspections,
      icon: AlertTriangle,
      color: overdueInspections > 0 ? "text-destructive" : "text-muted-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
      {cards.map((c) => (
        <Card key={c.label} data-testid={`card-summary-${c.label.toLowerCase().replace(/\s+/g, "-")}`}>
          <CardContent className="p-4 flex flex-col items-center gap-1">
            <c.icon className={`h-5 w-5 ${c.color}`} />
            <span className={`text-2xl font-bold ${c.color}`}>{c.value}</span>
            <span className="text-xs text-muted-foreground text-center">{c.label}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function EquipmentCompliancePage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("insurance");
  const [searchTerm, setSearchTerm] = useState("");

  const [insuranceDialogOpen, setInsuranceDialogOpen] = useState(false);
  const [editingInsurance, setEditingInsurance] = useState<EquipmentInsurance | null>(null);

  const [certDialogOpen, setCertDialogOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<StatutoryCertificate | null>(null);

  const [inspectionDialogOpen, setInspectionDialogOpen] = useState(false);
  const [editingInspection, setEditingInspection] = useState<SafetyInspection | null>(null);

  const { data: equipment = [], isLoading: loadingEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: insurance = [], isLoading: loadingInsurance } = useQuery<EquipmentInsurance[]>({
    queryKey: ["/api/cmms/equipment-insurance"],
  });

  const { data: certificates = [], isLoading: loadingCerts } = useQuery<StatutoryCertificate[]>({
    queryKey: ["/api/cmms/statutory-certificates"],
  });

  const { data: inspections = [], isLoading: loadingInspections } = useQuery<SafetyInspection[]>({
    queryKey: ["/api/cmms/safety-inspections"],
  });

  const equipmentMap = useMemo(() => {
    const map = new Map<string, Equipment>();
    equipment.forEach((e) => map.set(e.id, e));
    return map;
  }, [equipment]);

  const getEquipmentName = (id: string) => {
    const eq = equipmentMap.get(id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const isLoading = loadingEquipment || loadingInsurance || loadingCerts || loadingInspections;

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="loading-compliance">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="page-equipment-compliance">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Equipment Compliance</h1>
          <p className="text-sm text-muted-foreground">
            Insurance, statutory certificates, and safety inspections
          </p>
        </div>
      </div>

      <DashboardSummary
        insurance={insurance}
        certificates={certificates}
        inspections={inspections}
        equipmentMap={equipmentMap}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-compliance">
          <TabsTrigger value="insurance" data-testid="tab-insurance">
            <Shield className="h-4 w-4 mr-1" />
            Insurance
          </TabsTrigger>
          <TabsTrigger value="certificates" data-testid="tab-certificates">
            <FileText className="h-4 w-4 mr-1" />
            Statutory Certificates
          </TabsTrigger>
          <TabsTrigger value="inspections" data-testid="tab-inspections">
            <ShieldCheck className="h-4 w-4 mr-1" />
            Safety Inspections
          </TabsTrigger>
        </TabsList>

        <TabsContent value="insurance">
          <InsuranceTab
            insurance={insurance}
            equipmentMap={equipmentMap}
            equipment={equipment}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            dialogOpen={insuranceDialogOpen}
            setDialogOpen={setInsuranceDialogOpen}
            editing={editingInsurance}
            setEditing={setEditingInsurance}
            getEquipmentName={getEquipmentName}
          />
        </TabsContent>

        <TabsContent value="certificates">
          <CertificatesTab
            certificates={certificates}
            equipmentMap={equipmentMap}
            equipment={equipment}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            dialogOpen={certDialogOpen}
            setDialogOpen={setCertDialogOpen}
            editing={editingCert}
            setEditing={setEditingCert}
            getEquipmentName={getEquipmentName}
          />
        </TabsContent>

        <TabsContent value="inspections">
          <InspectionsTab
            inspections={inspections}
            equipmentMap={equipmentMap}
            equipment={equipment}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            dialogOpen={inspectionDialogOpen}
            setDialogOpen={setInspectionDialogOpen}
            editing={editingInspection}
            setEditing={setEditingInspection}
            getEquipmentName={getEquipmentName}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InsuranceTab({
  insurance,
  equipmentMap,
  equipment,
  searchTerm,
  setSearchTerm,
  dialogOpen,
  setDialogOpen,
  editing,
  setEditing,
  getEquipmentName,
}: {
  insurance: EquipmentInsurance[];
  equipmentMap: Map<string, Equipment>;
  equipment: Equipment[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  dialogOpen: boolean;
  setDialogOpen: (v: boolean) => void;
  editing: EquipmentInsurance | null;
  setEditing: (v: EquipmentInsurance | null) => void;
  getEquipmentName: (id: string) => string;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, any>>({});

  const filtered = useMemo(() => {
    if (!searchTerm) return insurance;
    const s = searchTerm.toLowerCase();
    return insurance.filter((i) => {
      const eqName = getEquipmentName(i.equipmentId).toLowerCase();
      return (
        eqName.includes(s) ||
        i.policyNumber?.toLowerCase().includes(s) ||
        i.insuranceProvider?.toLowerCase().includes(s) ||
        i.status?.toLowerCase().includes(s)
      );
    });
  }, [insurance, searchTerm, getEquipmentName]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const res = await apiRequest("POST", "/api/cmms/equipment-insurance", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment-insurance"] });
      setDialogOpen(false);
      toast({ title: "Insurance policy created" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, any> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/equipment-insurance/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment-insurance"] });
      setDialogOpen(false);
      setEditing(null);
      toast({ title: "Insurance policy updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      equipmentId: "",
      policyNumber: "",
      insuranceProvider: "",
      coverageType: "COMPREHENSIVE",
      coverageAmount: "",
      premiumAmount: "",
      premiumFrequency: "ANNUAL",
      policyStartDate: "",
      policyEndDate: "",
      lastPremiumPaidDate: "",
      agentName: "",
      agentContact: "",
      policyDocumentUrl: "",
      status: "ACTIVE",
    });
    setDialogOpen(true);
  };

  const openEdit = (item: EquipmentInsurance) => {
    setEditing(item);
    setForm({
      equipmentId: item.equipmentId,
      policyNumber: item.policyNumber || "",
      insuranceProvider: item.insuranceProvider || "",
      coverageType: item.coverageType || "COMPREHENSIVE",
      coverageAmount: item.coverageAmount || "",
      premiumAmount: item.premiumAmount || "",
      premiumFrequency: item.premiumFrequency || "ANNUAL",
      policyStartDate: item.policyStartDate || "",
      policyEndDate: item.policyEndDate || "",
      lastPremiumPaidDate: item.lastPremiumPaidDate || "",
      agentName: item.agentName || "",
      agentContact: item.agentContact || "",
      policyDocumentUrl: item.policyDocumentUrl || "",
      status: item.status || "ACTIVE",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const payload = { ...form };
    if (!payload.coverageAmount) delete payload.coverageAmount;
    if (!payload.premiumAmount) delete payload.premiumAmount;
    if (!payload.policyStartDate) delete payload.policyStartDate;
    if (!payload.policyEndDate) delete payload.policyEndDate;
    if (!payload.lastPremiumPaidDate) delete payload.lastPremiumPaidDate;

    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search insurance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-insurance"
          />
        </div>
        <Button onClick={openCreate} data-testid="button-add-insurance">
          <Plus className="h-4 w-4 mr-1" />
          Add Insurance
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Policy Number</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Coverage</TableHead>
              <TableHead>Coverage Amount</TableHead>
              <TableHead>Premium</TableHead>
              <TableHead>Policy End</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  No insurance records found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => {
                const autoStatus = getInsuranceAutoStatus(item.policyEndDate);
                const daysLeft = item.policyEndDate
                  ? differenceInDays(parseISO(item.policyEndDate), new Date())
                  : null;
                return (
                  <TableRow key={item.id} data-testid={`row-insurance-${item.id}`}>
                    <TableCell className="font-medium">{getEquipmentName(item.equipmentId)}</TableCell>
                    <TableCell>{item.policyNumber || "-"}</TableCell>
                    <TableCell>{item.insuranceProvider || "-"}</TableCell>
                    <TableCell>
                      {coverageTypes.find((c) => c.value === item.coverageType)?.label || item.coverageType || "-"}
                    </TableCell>
                    <TableCell>{item.coverageAmount ? `₹${Number(item.coverageAmount).toLocaleString()}` : "-"}</TableCell>
                    <TableCell>{item.premiumAmount ? `₹${Number(item.premiumAmount).toLocaleString()}` : "-"}</TableCell>
                    <TableCell>
                      {item.policyEndDate ? format(parseISO(item.policyEndDate), "dd MMM yyyy") : "-"}
                      {daysLeft !== null && daysLeft > 0 && daysLeft <= 30 && (
                        <Badge variant="secondary" className="ml-1">{daysLeft}d left</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={autoStatus} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(item)}
                        data-testid={`button-edit-insurance-${item.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-insurance-dialog-title">
              {editing ? "Edit Insurance Policy" : "Add Insurance Policy"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Equipment</Label>
              <Select value={form.equipmentId} onValueChange={(v) => setForm({ ...form, equipmentId: v })}>
                <SelectTrigger data-testid="select-insurance-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipment.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.equipmentCode} - {e.equipmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Policy Number</Label>
              <Input
                value={form.policyNumber}
                onChange={(e) => setForm({ ...form, policyNumber: e.target.value })}
                data-testid="input-policy-number"
              />
            </div>
            <div>
              <Label>Insurance Provider</Label>
              <Input
                value={form.insuranceProvider}
                onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })}
                data-testid="input-insurance-provider"
              />
            </div>
            <div>
              <Label>Coverage Type</Label>
              <Select value={form.coverageType} onValueChange={(v) => setForm({ ...form, coverageType: v })}>
                <SelectTrigger data-testid="select-coverage-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {coverageTypes.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Coverage Amount (₹)</Label>
              <Input
                type="number"
                value={form.coverageAmount}
                onChange={(e) => setForm({ ...form, coverageAmount: e.target.value })}
                data-testid="input-coverage-amount"
              />
            </div>
            <div>
              <Label>Premium Amount (₹)</Label>
              <Input
                type="number"
                value={form.premiumAmount}
                onChange={(e) => setForm({ ...form, premiumAmount: e.target.value })}
                data-testid="input-premium-amount"
              />
            </div>
            <div>
              <Label>Premium Frequency</Label>
              <Select value={form.premiumFrequency} onValueChange={(v) => setForm({ ...form, premiumFrequency: v })}>
                <SelectTrigger data-testid="select-premium-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {premiumFrequencies.map((f) => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Policy Start Date</Label>
              <Input
                type="date"
                value={form.policyStartDate}
                onChange={(e) => setForm({ ...form, policyStartDate: e.target.value })}
                data-testid="input-policy-start-date"
              />
            </div>
            <div>
              <Label>Policy End Date</Label>
              <Input
                type="date"
                value={form.policyEndDate}
                onChange={(e) => setForm({ ...form, policyEndDate: e.target.value })}
                data-testid="input-policy-end-date"
              />
            </div>
            <div>
              <Label>Last Premium Paid Date</Label>
              <Input
                type="date"
                value={form.lastPremiumPaidDate}
                onChange={(e) => setForm({ ...form, lastPremiumPaidDate: e.target.value })}
                data-testid="input-last-premium-paid"
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-insurance-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {insuranceStatuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Agent Name</Label>
              <Input
                value={form.agentName}
                onChange={(e) => setForm({ ...form, agentName: e.target.value })}
                data-testid="input-agent-name"
              />
            </div>
            <div>
              <Label>Agent Contact</Label>
              <Input
                value={form.agentContact}
                onChange={(e) => setForm({ ...form, agentContact: e.target.value })}
                data-testid="input-agent-contact"
              />
            </div>
            <div className="col-span-2">
              <Label>Policy Document URL</Label>
              <Input
                value={form.policyDocumentUrl}
                onChange={(e) => setForm({ ...form, policyDocumentUrl: e.target.value })}
                data-testid="input-policy-document-url"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-insurance">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.equipmentId || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-insurance"
            >
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function CertificatesTab({
  certificates,
  equipmentMap,
  equipment,
  searchTerm,
  setSearchTerm,
  dialogOpen,
  setDialogOpen,
  editing,
  setEditing,
  getEquipmentName,
}: {
  certificates: StatutoryCertificate[];
  equipmentMap: Map<string, Equipment>;
  equipment: Equipment[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  dialogOpen: boolean;
  setDialogOpen: (v: boolean) => void;
  editing: StatutoryCertificate | null;
  setEditing: (v: StatutoryCertificate | null) => void;
  getEquipmentName: (id: string) => string;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, any>>({});

  const filtered = useMemo(() => {
    if (!searchTerm) return certificates;
    const s = searchTerm.toLowerCase();
    return certificates.filter((c) => {
      const eqName = getEquipmentName(c.equipmentId).toLowerCase();
      return (
        eqName.includes(s) ||
        c.certificateNumber?.toLowerCase().includes(s) ||
        c.certificateType?.toLowerCase().includes(s) ||
        c.issuingAuthority?.toLowerCase().includes(s)
      );
    });
  }, [certificates, searchTerm, getEquipmentName]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const res = await apiRequest("POST", "/api/cmms/statutory-certificates", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/statutory-certificates"] });
      setDialogOpen(false);
      toast({ title: "Certificate created" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, any> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/statutory-certificates/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/statutory-certificates"] });
      setDialogOpen(false);
      setEditing(null);
      toast({ title: "Certificate updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      equipmentId: "",
      certificateType: "BOILER_INSPECTION",
      certificateNumber: "",
      issuingAuthority: "",
      issueDate: "",
      validUntil: "",
      certificateFileUrl: "",
      inspectionAgency: "",
      result: "APPROVED",
      conditionsRemarks: "",
      nextInspectionDue: "",
      alertDaysBefore: 30,
      status: "VALID",
    });
    setDialogOpen(true);
  };

  const openEdit = (item: StatutoryCertificate) => {
    setEditing(item);
    setForm({
      equipmentId: item.equipmentId,
      certificateType: item.certificateType,
      certificateNumber: item.certificateNumber || "",
      issuingAuthority: item.issuingAuthority || "",
      issueDate: item.issueDate || "",
      validUntil: item.validUntil || "",
      certificateFileUrl: item.certificateFileUrl || "",
      inspectionAgency: item.inspectionAgency || "",
      result: item.result || "APPROVED",
      conditionsRemarks: item.conditionsRemarks || "",
      nextInspectionDue: item.nextInspectionDue || "",
      alertDaysBefore: item.alertDaysBefore ?? 30,
      status: item.status || "VALID",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const payload = { ...form };
    if (!payload.issueDate) delete payload.issueDate;
    if (!payload.validUntil) delete payload.validUntil;
    if (!payload.nextInspectionDue) delete payload.nextInspectionDue;

    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search certificates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-certificates"
          />
        </div>
        <Button onClick={openCreate} data-testid="button-add-certificate">
          <Plus className="h-4 w-4 mr-1" />
          Add Certificate
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Certificate No.</TableHead>
              <TableHead>Issuing Authority</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No statutory certificates found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => {
                const autoStatus = getAutoStatus(item.validUntil);
                const daysLeft = item.validUntil
                  ? differenceInDays(parseISO(item.validUntil), new Date())
                  : null;
                return (
                  <TableRow key={item.id} data-testid={`row-certificate-${item.id}`}>
                    <TableCell className="font-medium">{getEquipmentName(item.equipmentId)}</TableCell>
                    <TableCell>
                      {certificateTypes.find((c) => c.value === item.certificateType)?.label || item.certificateType}
                    </TableCell>
                    <TableCell>{item.certificateNumber || "-"}</TableCell>
                    <TableCell>{item.issuingAuthority || "-"}</TableCell>
                    <TableCell>
                      {item.validUntil ? format(parseISO(item.validUntil), "dd MMM yyyy") : "-"}
                      {daysLeft !== null && daysLeft > 0 && daysLeft <= 30 && (
                        <Badge variant="secondary" className="ml-1">{daysLeft}d left</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.result} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={autoStatus} />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(item)}
                        data-testid={`button-edit-certificate-${item.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-cert-dialog-title">
              {editing ? "Edit Statutory Certificate" : "Add Statutory Certificate"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Equipment</Label>
              <Select value={form.equipmentId} onValueChange={(v) => setForm({ ...form, equipmentId: v })}>
                <SelectTrigger data-testid="select-cert-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipment.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.equipmentCode} - {e.equipmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Certificate Type</Label>
              <Select value={form.certificateType} onValueChange={(v) => setForm({ ...form, certificateType: v })}>
                <SelectTrigger data-testid="select-cert-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {certificateTypes.map((c) => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Certificate Number</Label>
              <Input
                value={form.certificateNumber}
                onChange={(e) => setForm({ ...form, certificateNumber: e.target.value })}
                data-testid="input-cert-number"
              />
            </div>
            <div>
              <Label>Issuing Authority</Label>
              <Input
                value={form.issuingAuthority}
                onChange={(e) => setForm({ ...form, issuingAuthority: e.target.value })}
                data-testid="input-issuing-authority"
              />
            </div>
            <div>
              <Label>Inspection Agency</Label>
              <Input
                value={form.inspectionAgency}
                onChange={(e) => setForm({ ...form, inspectionAgency: e.target.value })}
                data-testid="input-inspection-agency"
              />
            </div>
            <div>
              <Label>Issue Date</Label>
              <Input
                type="date"
                value={form.issueDate}
                onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                data-testid="input-cert-issue-date"
              />
            </div>
            <div>
              <Label>Valid Until</Label>
              <Input
                type="date"
                value={form.validUntil}
                onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                data-testid="input-cert-valid-until"
              />
            </div>
            <div>
              <Label>Result</Label>
              <Select value={form.result} onValueChange={(v) => setForm({ ...form, result: v })}>
                <SelectTrigger data-testid="select-cert-result">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {certResults.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Alert Days Before</Label>
              <Input
                type="number"
                value={form.alertDaysBefore}
                onChange={(e) => setForm({ ...form, alertDaysBefore: parseInt(e.target.value) || 30 })}
                data-testid="input-alert-days"
              />
            </div>
            <div>
              <Label>Next Inspection Due</Label>
              <Input
                type="date"
                value={form.nextInspectionDue}
                onChange={(e) => setForm({ ...form, nextInspectionDue: e.target.value })}
                data-testid="input-next-inspection-due"
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger data-testid="select-cert-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {certStatuses.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label>Conditions / Remarks</Label>
              <Textarea
                value={form.conditionsRemarks}
                onChange={(e) => setForm({ ...form, conditionsRemarks: e.target.value })}
                data-testid="input-conditions-remarks"
              />
            </div>
            <div className="col-span-2">
              <Label>Certificate File URL</Label>
              <Input
                value={form.certificateFileUrl}
                onChange={(e) => setForm({ ...form, certificateFileUrl: e.target.value })}
                data-testid="input-cert-file-url"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-cert">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.equipmentId || !form.certificateType || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-cert"
            >
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function InspectionsTab({
  inspections,
  equipmentMap,
  equipment,
  searchTerm,
  setSearchTerm,
  dialogOpen,
  setDialogOpen,
  editing,
  setEditing,
  getEquipmentName,
}: {
  inspections: SafetyInspection[];
  equipmentMap: Map<string, Equipment>;
  equipment: Equipment[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  dialogOpen: boolean;
  setDialogOpen: (v: boolean) => void;
  editing: SafetyInspection | null;
  setEditing: (v: SafetyInspection | null) => void;
  getEquipmentName: (id: string) => string;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<Record<string, any>>({});

  const filtered = useMemo(() => {
    if (!searchTerm) return inspections;
    const s = searchTerm.toLowerCase();
    return inspections.filter((i) => {
      const eqName = getEquipmentName(i.equipmentId).toLowerCase();
      return (
        eqName.includes(s) ||
        i.inspectionType?.toLowerCase().includes(s) ||
        i.inspectorName?.toLowerCase().includes(s) ||
        i.result?.toLowerCase().includes(s)
      );
    });
  }, [inspections, searchTerm, getEquipmentName]);

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      const res = await apiRequest("POST", "/api/cmms/safety-inspections", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/safety-inspections"] });
      setDialogOpen(false);
      toast({ title: "Safety inspection created" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, any> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/safety-inspections/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/safety-inspections"] });
      setDialogOpen(false);
      setEditing(null);
      toast({ title: "Safety inspection updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      equipmentId: "",
      inspectionType: "SAFETY_AUDIT",
      inspectionDate: new Date().toISOString().split("T")[0],
      nextDueDate: "",
      inspectorName: "",
      result: "PASS",
      findings: "",
      correctiveActionsRequired: "",
      correctiveActionCompletedDate: "",
      certificateReportUrl: "",
      linkedIncidentId: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (item: SafetyInspection) => {
    setEditing(item);
    setForm({
      equipmentId: item.equipmentId,
      inspectionType: item.inspectionType,
      inspectionDate: item.inspectionDate || "",
      nextDueDate: item.nextDueDate || "",
      inspectorName: item.inspectorName || "",
      result: item.result || "PASS",
      findings: item.findings || "",
      correctiveActionsRequired: item.correctiveActionsRequired || "",
      correctiveActionCompletedDate: item.correctiveActionCompletedDate || "",
      certificateReportUrl: item.certificateReportUrl || "",
      linkedIncidentId: item.linkedIncidentId || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const payload = { ...form };
    if (!payload.nextDueDate) delete payload.nextDueDate;
    if (!payload.correctiveActionCompletedDate) delete payload.correctiveActionCompletedDate;
    if (!payload.linkedIncidentId) delete payload.linkedIncidentId;

    if (editing) {
      updateMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search inspections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-inspections"
          />
        </div>
        <Button onClick={openCreate} data-testid="button-add-inspection">
          <Plus className="h-4 w-4 mr-1" />
          Add Inspection
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Inspector</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Next Due</TableHead>
              <TableHead>Corrective Action</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                  No safety inspections found
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item) => {
                const isOverdue = item.nextDueDate && isBefore(parseISO(item.nextDueDate), new Date());
                const daysUntilDue = item.nextDueDate
                  ? differenceInDays(parseISO(item.nextDueDate), new Date())
                  : null;
                return (
                  <TableRow key={item.id} data-testid={`row-inspection-${item.id}`}>
                    <TableCell className="font-medium">{getEquipmentName(item.equipmentId)}</TableCell>
                    <TableCell>
                      {inspectionTypes.find((t) => t.value === item.inspectionType)?.label || item.inspectionType}
                    </TableCell>
                    <TableCell>
                      {item.inspectionDate ? format(parseISO(item.inspectionDate), "dd MMM yyyy") : "-"}
                    </TableCell>
                    <TableCell>{item.inspectorName || "-"}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.result} />
                    </TableCell>
                    <TableCell>
                      {item.nextDueDate ? (
                        <span className={isOverdue ? "text-destructive font-medium" : ""}>
                          {format(parseISO(item.nextDueDate), "dd MMM yyyy")}
                          {isOverdue && (
                            <Badge variant="destructive" className="ml-1">Overdue</Badge>
                          )}
                          {!isOverdue && daysUntilDue !== null && daysUntilDue <= 30 && (
                            <Badge variant="secondary" className="ml-1">{daysUntilDue}d</Badge>
                          )}
                        </span>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {item.correctiveActionsRequired || "-"}
                      {item.correctiveActionCompletedDate && (
                        <Badge variant="default" className="ml-1">
                          <CheckCircle2 className="h-3 w-3 mr-0.5" />
                          Done
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openEdit(item)}
                        data-testid={`button-edit-inspection-${item.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-inspection-dialog-title">
              {editing ? "Edit Safety Inspection" : "Add Safety Inspection"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Equipment</Label>
              <Select value={form.equipmentId} onValueChange={(v) => setForm({ ...form, equipmentId: v })}>
                <SelectTrigger data-testid="select-inspection-equipment">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {equipment.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.equipmentCode} - {e.equipmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Inspection Type</Label>
              <Select value={form.inspectionType} onValueChange={(v) => setForm({ ...form, inspectionType: v })}>
                <SelectTrigger data-testid="select-inspection-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {inspectionTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Inspection Date</Label>
              <Input
                type="date"
                value={form.inspectionDate}
                onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })}
                data-testid="input-inspection-date"
              />
            </div>
            <div>
              <Label>Inspector Name</Label>
              <Input
                value={form.inspectorName}
                onChange={(e) => setForm({ ...form, inspectorName: e.target.value })}
                data-testid="input-inspector-name"
              />
            </div>
            <div>
              <Label>Result</Label>
              <Select value={form.result} onValueChange={(v) => setForm({ ...form, result: v })}>
                <SelectTrigger data-testid="select-inspection-result">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {inspectionResults.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Next Due Date</Label>
              <Input
                type="date"
                value={form.nextDueDate}
                onChange={(e) => setForm({ ...form, nextDueDate: e.target.value })}
                data-testid="input-next-due-date"
              />
            </div>
            <div>
              <Label>Corrective Action Completed Date</Label>
              <Input
                type="date"
                value={form.correctiveActionCompletedDate}
                onChange={(e) => setForm({ ...form, correctiveActionCompletedDate: e.target.value })}
                data-testid="input-corrective-action-date"
              />
            </div>
            <div className="col-span-2">
              <Label>Findings</Label>
              <Textarea
                value={form.findings}
                onChange={(e) => setForm({ ...form, findings: e.target.value })}
                data-testid="input-findings"
              />
            </div>
            <div className="col-span-2">
              <Label>Corrective Actions Required</Label>
              <Textarea
                value={form.correctiveActionsRequired}
                onChange={(e) => setForm({ ...form, correctiveActionsRequired: e.target.value })}
                data-testid="input-corrective-actions"
              />
            </div>
            <div className="col-span-2">
              <Label>Certificate/Report URL</Label>
              <Input
                value={form.certificateReportUrl}
                onChange={(e) => setForm({ ...form, certificateReportUrl: e.target.value })}
                data-testid="input-report-url"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel-inspection">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.equipmentId || !form.inspectionType || !form.inspectionDate || createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-inspection"
            >
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
