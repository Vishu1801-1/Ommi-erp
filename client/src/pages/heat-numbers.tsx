import { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Search,
  RefreshCw,
  FlaskConical,
  Pencil,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import type { HeatNumber, MaterialGrade, Party, HeatNumberChemistry } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const qcStatuses = [
  { value: "PENDING", label: "Pending", color: "bg-yellow-500" },
  { value: "APPROVED", label: "Approved", color: "bg-green-500" },
  { value: "REJECTED", label: "Rejected", color: "bg-red-500" },
  { value: "CONDITIONAL", label: "Conditional", color: "bg-orange-500" },
];

type GradeElement = {
  id: string;
  materialGradeId: string;
  elementSymbol: string;
  elementName: string;
  minValue: string | null;
  maxValue: string | null;
  targetValue: string | null;
  isActive: boolean;
  displayOrder: number;
};

const CHEMISTRY_FIELDS = [
  { key: "carbonActual", label: "Carbon", symbol: "C" },
  { key: "manganeseActual", label: "Manganese", symbol: "Mn" },
  { key: "siliconActual", label: "Silicon", symbol: "Si" },
  { key: "sulphurActual", label: "Sulphur", symbol: "S" },
  { key: "phosphorusActual", label: "Phosphorus", symbol: "P" },
  { key: "chromiumActual", label: "Chromium", symbol: "Cr" },
  { key: "nickelActual", label: "Nickel", symbol: "Ni" },
  { key: "molybdenumActual", label: "Molybdenum", symbol: "Mo" },
  { key: "vanadiumActual", label: "Vanadium", symbol: "V" },
  { key: "copperActual", label: "Copper", symbol: "Cu" },
  { key: "aluminumActual", label: "Aluminum", symbol: "Al" },
  { key: "titaniumActual", label: "Titanium", symbol: "Ti" },
  { key: "niobiumActual", label: "Niobium", symbol: "Nb" },
  { key: "boronActual", label: "Boron", symbol: "B" },
  { key: "nitrogenActual", label: "Nitrogen", symbol: "N" },
] as const;

const MECHANICAL_FIELDS = [
  { key: "tensileStrengthActual", label: "Tensile Strength (MPa)", unit: "MPa" },
  { key: "yieldStrengthActual", label: "Yield Strength (MPa)", unit: "MPa" },
  { key: "elongationActual", label: "Elongation (%)", unit: "%" },
  { key: "hardnessActual", label: "Hardness (HB)", unit: "HB" },
  { key: "impactValueActual", label: "Impact Value (J)", unit: "J" },
] as const;

const HARDNESS_SCALES = ["BHN", "HRC", "HRB", "HV"] as const;

type FormDataType = {
  [K in typeof CHEMISTRY_FIELDS[number]["key"]]: string;
} & {
  [K in typeof MECHANICAL_FIELDS[number]["key"]]: string;
} & {
  heatNumber: string;
  supplierHeatNumber: string;
  supplierId: string;
  materialGradeId: string;
  receivedWeight: string;
  receivedBars: string;
  qcStatus: string;
  testCertificateNumber: string;
  hardnessScale: string;
};

const emptyHeatNumber: FormDataType = {
  heatNumber: "",
  supplierHeatNumber: "",
  supplierId: "",
  materialGradeId: "",
  carbonActual: "",
  manganeseActual: "",
  siliconActual: "",
  sulphurActual: "",
  phosphorusActual: "",
  chromiumActual: "",
  nickelActual: "",
  molybdenumActual: "",
  vanadiumActual: "",
  copperActual: "",
  aluminumActual: "",
  titaniumActual: "",
  niobiumActual: "",
  boronActual: "",
  nitrogenActual: "",
  tensileStrengthActual: "",
  yieldStrengthActual: "",
  elongationActual: "",
  hardnessActual: "",
  impactValueActual: "",
  receivedWeight: "",
  receivedBars: "",
  qcStatus: "PENDING",
  testCertificateNumber: "",
  hardnessScale: "",
};

export default function HeatNumbersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedHeatNumber, setSelectedHeatNumber] = useState<HeatNumber | null>(null);
  const [formData, setFormData] = useState(emptyHeatNumber);
  const [overflowChemistry, setOverflowChemistry] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const { data: heatNumbers, isLoading, refetch } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: suppliers } = useQuery<Party[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: gradeElements } = useQuery<GradeElement[]>({
    queryKey: ["/api/material-grades", formData.materialGradeId, "elements"],
    queryFn: () => fetch(`/api/material-grades/${formData.materialGradeId}/elements`).then(r => r.json()),
    enabled: !!formData.materialGradeId,
  });

  const selectedGrade = materialGrades?.find(g => g.id === formData.materialGradeId);

  const knownSymbols = new Set(CHEMISTRY_FIELDS.map(f => f.symbol));

  const overflowElements = (() => {
    if (!gradeElements || gradeElements.length === 0) return [];
    return gradeElements
      .filter(e => e.isActive && !knownSymbols.has(e.elementSymbol))
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  })();

  const getSpecStatus = (val: number, minVal?: string | null, maxVal?: string | null): "ok" | "amber" | "red" => {
    if (isNaN(val)) return "ok";
    const min = minVal ? parseFloat(minVal) : null;
    const max = maxVal ? parseFloat(maxVal) : null;
    if (min !== null && val < min) return "red";
    if (max !== null && val > max) return "red";
    if (min !== null && max !== null) {
      const range = max - min;
      const margin = range * 0.1;
      if (val <= min + margin || val >= max - margin) return "amber";
    } else if (min !== null) {
      const margin = Math.abs(min) * 0.1;
      if (val <= min + margin) return "amber";
    } else if (max !== null) {
      const margin = Math.abs(max) * 0.1;
      if (val >= max - margin) return "amber";
    }
    return "ok";
  };

  const specClasses = (status: "ok" | "amber" | "red") => {
    if (status === "red") return { input: "border-red-500 text-red-600", text: "text-red-500 font-medium", label: "Out of spec" };
    if (status === "amber") return { input: "border-amber-500 text-amber-600", text: "text-amber-500 font-medium", label: "Near spec limit" };
    return { input: "", text: "text-muted-foreground", label: "" };
  };

  const activeChemistryFields = (() => {
    if (!gradeElements || gradeElements.length === 0) return [...CHEMISTRY_FIELDS];
    const activeElements = gradeElements.filter(e => e.isActive);
    if (activeElements.length === 0) return [...CHEMISTRY_FIELDS];
    const orderMap = new Map(activeElements.map(e => [e.elementSymbol, e.displayOrder ?? 999]));
    return CHEMISTRY_FIELDS
      .filter(f => orderMap.has(f.symbol))
      .sort((a, b) => (orderMap.get(a.symbol) ?? 999) - (orderMap.get(b.symbol) ?? 999));
  })();

  const saveOverflowChemistry = async (heatNumberId: string) => {
    const entries = overflowElements.map(oe => ({
      elementSymbol: oe.elementSymbol,
      elementName: oe.elementName,
      actualValue: overflowChemistry[oe.elementSymbol] || null,
      minValue: oe.minValue ?? undefined,
      maxValue: oe.maxValue ?? undefined,
      isOutOfSpec: overflowChemistry[oe.elementSymbol] && (oe.minValue || oe.maxValue) ? getSpecStatus(parseFloat(overflowChemistry[oe.elementSymbol]), oe.minValue, oe.maxValue) === "red" : false,
    }));
    await apiRequest("PUT", `/api/heat-numbers/${heatNumberId}/chemistry`, { entries, replaceAll: true });
  };

  const createMutation = useMutation({
    mutationFn: async (data: FormDataType) => {
      const payload: Record<string, any> = { ...data };
      payload.supplierId = data.supplierId || undefined;
      payload.receivedWeight = data.receivedWeight || undefined;
      payload.receivedBars = data.receivedBars ? parseInt(data.receivedBars) : undefined;
      payload.hardnessScale = data.hardnessScale || selectedGrade?.hardnessScale || undefined;
      for (const f of CHEMISTRY_FIELDS) {
        payload[f.key] = data[f.key] || undefined;
      }
      for (const f of MECHANICAL_FIELDS) {
        payload[f.key] = data[f.key] || undefined;
      }
      const resp = await apiRequest("POST", "/api/wms/heat-numbers", payload);
      const created = await resp.json();
      if (created?.id) {
        await saveOverflowChemistry(created.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/heat-numbers"] });
      setIsCreateOpen(false);
      setFormData(emptyHeatNumber);
      setOverflowChemistry({});
      toast({ title: "Heat number created", description: "The heat number has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create heat number", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormDataType> }) => {
      const payload: Record<string, any> = { ...data };
      payload.supplierId = data.supplierId || undefined;
      payload.receivedWeight = data.receivedWeight || undefined;
      payload.receivedBars = data.receivedBars ? parseInt(data.receivedBars as string) : undefined;
      payload.hardnessScale = data.hardnessScale || selectedGrade?.hardnessScale || undefined;
      for (const f of CHEMISTRY_FIELDS) {
        if (f.key in (data as any)) payload[f.key] = (data as any)[f.key] || undefined;
      }
      for (const f of MECHANICAL_FIELDS) {
        if (f.key in (data as any)) payload[f.key] = (data as any)[f.key] || undefined;
      }
      await apiRequest("PUT", `/api/wms/heat-numbers/${id}`, payload);
      await saveOverflowChemistry(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/heat-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heat-numbers"] });
      setIsEditOpen(false);
      setSelectedHeatNumber(null);
      setOverflowChemistry({});
      toast({ title: "Heat number updated", description: "The heat number has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update heat number", variant: "destructive" });
    },
  });

  const filteredHeatNumbers = heatNumbers?.filter(h => {
    const matchesSearch = 
      h.heatNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (h.supplierHeatNumber?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "all" || h.qcStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getMaterialGradeName = (gradeId: string, heatNumber?: any) => {
    if (heatNumber?.gradeCode) return heatNumber.gradeCode;
    const grade = materialGrades?.find(g => g.id === gradeId);
    return grade ? `${grade.gradeCode} - ${grade.gradeName}` : "-";
  };

  const getSupplierName = (supplierId: string | null, heatNumber?: any) => {
    if (heatNumber?.supplierName) return heatNumber.supplierName;
    if (!supplierId) return "-";
    const supplier = suppliers?.find(s => s.id === supplierId);
    return supplier?.partyName || supplierId || "-";
  };

  const getQcStatusBadge = (status: string | null) => {
    const statusConfig = qcStatuses.find(s => s.value === status);
    if (!statusConfig) return <Badge variant="outline">Unknown</Badge>;
    
    return (
      <Badge className={statusConfig.color}>
        {statusConfig.label}
      </Badge>
    );
  };

  const openEditDialog = async (heatNumber: HeatNumber) => {
    let fullData = heatNumber;
    try {
      const detailResp = await fetch(`/api/heat-numbers/${heatNumber.id}`);
      if (detailResp.ok) {
        fullData = await detailResp.json();
      }
    } catch {}
    const fd: FormDataType = {
      ...emptyHeatNumber,
      heatNumber: fullData.heatNumber,
      supplierHeatNumber: fullData.supplierHeatNumber || "",
      supplierId: fullData.supplierId || "",
      materialGradeId: fullData.materialGradeId,
      receivedWeight: fullData.receivedWeight || "",
      receivedBars: fullData.receivedBars?.toString() || "",
      qcStatus: fullData.qcStatus || "PENDING",
      testCertificateNumber: fullData.testCertificateNumber || "",
      hardnessScale: (fullData as any).hardnessScale || "",
    };
    for (const f of CHEMISTRY_FIELDS) {
      fd[f.key] = (fullData as any)[f.key] || "";
    }
    for (const f of MECHANICAL_FIELDS) {
      fd[f.key] = (fullData as any)[f.key] || "";
    }
    setFormData(fd);
    setSelectedHeatNumber(fullData);
    try {
      const chemResp = await fetch(`/api/heat-numbers/${heatNumber.id}/chemistry`);
      const chemData: HeatNumberChemistry[] = await chemResp.json();
      const overflow: Record<string, string> = {};
      chemData.forEach(c => { if (c.actualValue) overflow[c.elementSymbol] = c.actualValue; });
      setOverflowChemistry(overflow);
    } catch { setOverflowChemistry({}); }
    setIsEditOpen(true);
  };

  const pendingCount = heatNumbers?.filter(h => h.qcStatus === "PENDING").length || 0;
  const approvedCount = heatNumbers?.filter(h => h.qcStatus === "APPROVED").length || 0;
  const rejectedCount = heatNumbers?.filter(h => h.qcStatus === "REJECTED").length || 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Heat Numbers</h1>
          <p className="text-muted-foreground">Manage material heat numbers and chemistry verification</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => { setFormData(emptyHeatNumber); setIsCreateOpen(true); }} data-testid="button-create">
            <Plus className="w-4 h-4 mr-2" />
            Add Heat Number
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Heat Numbers</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{heatNumbers?.length || 0}</p>
              </div>
              <FlaskConical className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending QC</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-pending">
                  {pendingCount}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-approved">
                  {approvedCount}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-rejected">
                  {rejectedCount}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-muted-foreground" />
                Heat Number Master
              </CardTitle>
              <CardDescription>All heat numbers with chemistry data ({filteredHeatNumbers.length} shown)</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {qcStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search heat numbers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-[200px]"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Heat Number</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Supplier Heat #</TableHead>
                  <TableHead>Material Grade</TableHead>
                  <TableHead>QC Status</TableHead>
                  <TableHead>Chemistry</TableHead>
                  <TableHead>Received Wt (kg)</TableHead>
                  <TableHead>Bars</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredHeatNumbers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      <FlaskConical className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No heat numbers found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredHeatNumbers.map((heatNumber) => (
                    <TableRow key={heatNumber.id} data-testid={`row-heat-${heatNumber.id}`}>
                      <TableCell className="font-mono font-medium">{heatNumber.heatNumber}</TableCell>
                      <TableCell>{getSupplierName(heatNumber.supplierId, heatNumber)}</TableCell>
                      <TableCell>{heatNumber.supplierHeatNumber || "-"}</TableCell>
                      <TableCell>{getMaterialGradeName(heatNumber.materialGradeId, heatNumber)}</TableCell>
                      <TableCell>{getQcStatusBadge(heatNumber.qcStatus)}</TableCell>
                      <TableCell>
                        {heatNumber.chemistryMatch === true && (
                          <Badge className="bg-green-500">Match</Badge>
                        )}
                        {heatNumber.chemistryMatch === false && (
                          <Badge className="bg-red-500">Mismatch</Badge>
                        )}
                        {heatNumber.chemistryMatch === null && (
                          <Badge variant="outline">Pending</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-mono">{heatNumber.receivedWeight || "-"}</TableCell>
                      <TableCell className="font-mono">{heatNumber.receivedBars || "-"}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(heatNumber)}
                          data-testid={`button-edit-${heatNumber.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Heat Number</DialogTitle>
            <DialogDescription>Create a new heat number with chemistry data</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic" data-testid="tab-basic">Basic Info</TabsTrigger>
              <TabsTrigger value="chemistry" data-testid="tab-chemistry">Chemistry</TabsTrigger>
              <TabsTrigger value="mechanical" data-testid="tab-mechanical">Mechanical Tests</TabsTrigger>
            </TabsList>
            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="heatNumber">Heat Number *</Label>
                  <Input
                    id="heatNumber"
                    value={formData.heatNumber}
                    onChange={(e) => setFormData({ ...formData, heatNumber: e.target.value })}
                    data-testid="input-heat-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supplierHeatNumber">Supplier Heat Number</Label>
                  <Input
                    id="supplierHeatNumber"
                    value={formData.supplierHeatNumber}
                    onChange={(e) => setFormData({ ...formData, supplierHeatNumber: e.target.value })}
                    data-testid="input-supplier-heat"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplierId">Supplier</Label>
                  <Select 
                    value={formData.supplierId} 
                    onValueChange={(v) => setFormData({ ...formData, supplierId: v })}
                  >
                    <SelectTrigger data-testid="select-supplier">
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers?.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.partyCode} - {supplier.partyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="materialGradeId">Material Grade *</Label>
                  <Select 
                    value={formData.materialGradeId} 
                    onValueChange={(v) => setFormData({ ...formData, materialGradeId: v })}
                  >
                    <SelectTrigger data-testid="select-grade">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {materialGrades?.map((grade) => (
                        <SelectItem key={grade.id} value={grade.id}>
                          {grade.gradeCode} - {grade.gradeName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="receivedWeight">Received Weight (kg)</Label>
                  <Input
                    id="receivedWeight"
                    type="number"
                    value={formData.receivedWeight}
                    onChange={(e) => setFormData({ ...formData, receivedWeight: e.target.value })}
                    data-testid="input-received-weight"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="receivedBars">Received Bars</Label>
                  <Input
                    id="receivedBars"
                    type="number"
                    value={formData.receivedBars}
                    onChange={(e) => setFormData({ ...formData, receivedBars: e.target.value })}
                    data-testid="input-received-bars"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qcStatus">QC Status</Label>
                  <Select 
                    value={formData.qcStatus} 
                    onValueChange={(v) => setFormData({ ...formData, qcStatus: v })}
                  >
                    <SelectTrigger data-testid="select-qc-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {qcStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="testCertificateNumber">Test Certificate Number</Label>
                <Input
                  id="testCertificateNumber"
                  value={formData.testCertificateNumber}
                  onChange={(e) => setFormData({ ...formData, testCertificateNumber: e.target.value })}
                  data-testid="input-tc-number"
                />
              </div>
            </TabsContent>
            <TabsContent value="chemistry" className="space-y-4 py-4">
              {!formData.materialGradeId && (
                <p className="text-sm text-muted-foreground">Select a material grade first to see relevant chemistry fields.</p>
              )}
              <div className="grid grid-cols-4 gap-4">
                {activeChemistryFields.map((field) => {
                  const elem = gradeElements?.find(e => e.elementSymbol === field.symbol);
                  const hint = elem ? `Range: ${elem.minValue ?? "—"} – ${elem.maxValue ?? "—"}` : "";
                  const val = parseFloat(formData[field.key]);
                  const status = elem ? getSpecStatus(val, elem.minValue, elem.maxValue) : "ok";
                  const sc = specClasses(status);
                  return (
                    <div className="space-y-1" key={field.key}>
                      <Label htmlFor={field.key}>{field.label} ({field.symbol}) %</Label>
                      <Input
                        id={field.key}
                        type="number"
                        step="0.0001"
                        value={formData[field.key]}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        data-testid={`input-${field.symbol.toLowerCase()}`}
                        className={sc.input}
                      />
                      {hint && <p className={`text-xs ${sc.text}`}>{hint}</p>}
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </div>
                  );
                })}
                {overflowElements.map((oe) => {
                  const hint = `Range: ${oe.minValue ?? "—"} – ${oe.maxValue ?? "—"}`;
                  const val = parseFloat(overflowChemistry[oe.elementSymbol] || "");
                  const status = getSpecStatus(val, oe.minValue, oe.maxValue);
                  const sc = specClasses(status);
                  return (
                    <div className="space-y-1" key={oe.elementSymbol}>
                      <Label>{oe.elementName} ({oe.elementSymbol}) %</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={overflowChemistry[oe.elementSymbol] || ""}
                        onChange={(e) => setOverflowChemistry({ ...overflowChemistry, [oe.elementSymbol]: e.target.value })}
                        data-testid={`input-overflow-${oe.elementSymbol.toLowerCase()}`}
                        className={sc.input}
                      />
                      <p className={`text-xs ${sc.text}`}>{hint}</p>
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </div>
                  );
                })}
              </div>
            </TabsContent>
            <TabsContent value="mechanical" className="space-y-4 py-4">
              {!formData.materialGradeId && (
                <p className="text-sm text-muted-foreground">Select a material grade first to see required mechanical tests.</p>
              )}
              {selectedGrade && !selectedGrade.tensileTestRequired && !selectedGrade.hardnessTestRequired && !selectedGrade.impactTestRequired && (
                <p className="text-sm text-muted-foreground">No mechanical tests are required for this grade.</p>
              )}
              <div className="grid grid-cols-3 gap-4">
                {selectedGrade?.tensileTestRequired && (
                  <>
                    <div className="space-y-1">
                      <Label>Tensile Strength (MPa)</Label>
                      {(() => { const v = parseFloat(formData.tensileStrengthActual); const s = getSpecStatus(v, selectedGrade?.tensileStrengthMin, selectedGrade?.tensileStrengthMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.tensileStrengthActual} onChange={(e) => setFormData({ ...formData, tensileStrengthActual: e.target.value })} data-testid="input-tensile" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.tensileStrengthMin ?? "—"} – {selectedGrade?.tensileStrengthMax ?? "—"} MPa</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Yield Strength (MPa)</Label>
                      {(() => { const v = parseFloat(formData.yieldStrengthActual); const s = getSpecStatus(v, selectedGrade?.yieldStrengthMin, selectedGrade?.yieldStrengthMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.yieldStrengthActual} onChange={(e) => setFormData({ ...formData, yieldStrengthActual: e.target.value })} data-testid="input-yield" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.yieldStrengthMin ?? "—"} – {selectedGrade?.yieldStrengthMax ?? "—"} MPa</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Elongation (%)</Label>
                      {(() => { const v = parseFloat(formData.elongationActual); const s = getSpecStatus(v, selectedGrade?.elongationMin, selectedGrade?.elongationMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.elongationActual} onChange={(e) => setFormData({ ...formData, elongationActual: e.target.value })} data-testid="input-elongation" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.elongationMin ?? "—"} – {selectedGrade?.elongationMax ?? "—"} %</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                  </>
                )}
                {selectedGrade?.hardnessTestRequired && (
                  <>
                    <div className="space-y-1">
                      <Label>Hardness</Label>
                      {(() => { const v = parseFloat(formData.hardnessActual); const s = getSpecStatus(v, selectedGrade?.hardnessMin, selectedGrade?.hardnessMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.1" value={formData.hardnessActual} onChange={(e) => setFormData({ ...formData, hardnessActual: e.target.value })} data-testid="input-hardness" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.hardnessMin ?? "—"} – {selectedGrade?.hardnessMax ?? "—"} {selectedGrade?.hardnessScale || ""}</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Hardness Scale</Label>
                      <Select value={formData.hardnessScale || selectedGrade?.hardnessScale || ""} onValueChange={(v) => setFormData({ ...formData, hardnessScale: v })}>
                        <SelectTrigger data-testid="select-hardness-scale">
                          <SelectValue placeholder="Select scale" />
                        </SelectTrigger>
                        <SelectContent>
                          {HARDNESS_SCALES.map((scale) => (
                            <SelectItem key={scale} value={scale}>{scale}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedGrade?.hardnessScale && <p className="text-xs text-muted-foreground">Grade default: {selectedGrade.hardnessScale}</p>}
                    </div>
                  </>
                )}
                {selectedGrade?.impactTestRequired && (
                  <div className="space-y-1">
                    <Label>Impact Value (J)</Label>
                    {(() => { const v = parseFloat(formData.impactValueActual); const s = getSpecStatus(v, selectedGrade?.impactValueMin, null); const sc = specClasses(s); return (<>
                      <Input type="number" step="0.01" value={formData.impactValueActual} onChange={(e) => setFormData({ ...formData, impactValueActual: e.target.value })} data-testid="input-impact" className={sc.input} />
                      <p className={`text-xs ${sc.text}`}>Spec min: {selectedGrade?.impactValueMin ?? "—"} J {selectedGrade?.impactTestTemp != null ? `at ${selectedGrade.impactTestTemp}°C` : ""}</p>
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </>); })()}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.heatNumber || !formData.materialGradeId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Heat Number"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Heat Number</DialogTitle>
            <DialogDescription>Update heat number and chemistry data</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic" data-testid="tab-edit-basic">Basic Info</TabsTrigger>
              <TabsTrigger value="chemistry" data-testid="tab-edit-chemistry">Chemistry</TabsTrigger>
              <TabsTrigger value="mechanical" data-testid="tab-edit-mechanical">Mechanical Tests</TabsTrigger>
            </TabsList>
            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-heatNumber">Heat Number *</Label>
                  <Input
                    id="edit-heatNumber"
                    value={formData.heatNumber}
                    onChange={(e) => setFormData({ ...formData, heatNumber: e.target.value })}
                    data-testid="input-edit-heat-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-supplierHeatNumber">Supplier Heat Number</Label>
                  <Input
                    id="edit-supplierHeatNumber"
                    value={formData.supplierHeatNumber}
                    onChange={(e) => setFormData({ ...formData, supplierHeatNumber: e.target.value })}
                    data-testid="input-edit-supplier-heat"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-supplierId">Supplier</Label>
                  <Select 
                    value={formData.supplierId} 
                    onValueChange={(v) => setFormData({ ...formData, supplierId: v })}
                  >
                    <SelectTrigger data-testid="select-edit-supplier">
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers?.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.partyCode} - {supplier.partyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-materialGradeId">Material Grade *</Label>
                  <Select 
                    value={formData.materialGradeId} 
                    onValueChange={(v) => setFormData({ ...formData, materialGradeId: v })}
                  >
                    <SelectTrigger data-testid="select-edit-grade">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {materialGrades?.map((grade) => (
                        <SelectItem key={grade.id} value={grade.id}>
                          {grade.gradeCode} - {grade.gradeName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-receivedWeight">Received Weight (kg)</Label>
                  <Input
                    id="edit-receivedWeight"
                    type="number"
                    value={formData.receivedWeight}
                    onChange={(e) => setFormData({ ...formData, receivedWeight: e.target.value })}
                    data-testid="input-edit-received-weight"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-receivedBars">Received Bars</Label>
                  <Input
                    id="edit-receivedBars"
                    type="number"
                    value={formData.receivedBars}
                    onChange={(e) => setFormData({ ...formData, receivedBars: e.target.value })}
                    data-testid="input-edit-received-bars"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-qcStatus">QC Status</Label>
                  <Select 
                    value={formData.qcStatus} 
                    onValueChange={(v) => setFormData({ ...formData, qcStatus: v })}
                  >
                    <SelectTrigger data-testid="select-edit-qc-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {qcStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-testCertificateNumber">Test Certificate Number</Label>
                <Input
                  id="edit-testCertificateNumber"
                  value={formData.testCertificateNumber}
                  onChange={(e) => setFormData({ ...formData, testCertificateNumber: e.target.value })}
                  data-testid="input-edit-tc-number"
                />
              </div>
            </TabsContent>
            <TabsContent value="chemistry" className="space-y-4 py-4">
              <div className="grid grid-cols-4 gap-4">
                {activeChemistryFields.map((field) => {
                  const elem = gradeElements?.find(e => e.elementSymbol === field.symbol);
                  const hint = elem ? `Range: ${elem.minValue ?? "—"} – ${elem.maxValue ?? "—"}` : "";
                  const val = parseFloat(formData[field.key]);
                  const status = elem ? getSpecStatus(val, elem.minValue, elem.maxValue) : "ok";
                  const sc = specClasses(status);
                  return (
                    <div className="space-y-1" key={field.key}>
                      <Label htmlFor={`edit-${field.key}`}>{field.label} ({field.symbol}) %</Label>
                      <Input
                        id={`edit-${field.key}`}
                        type="number"
                        step="0.0001"
                        value={formData[field.key]}
                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                        data-testid={`input-edit-${field.symbol.toLowerCase()}`}
                        className={sc.input}
                      />
                      {hint && <p className={`text-xs ${sc.text}`}>{hint}</p>}
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </div>
                  );
                })}
                {overflowElements.map((oe) => {
                  const hint = `Range: ${oe.minValue ?? "—"} – ${oe.maxValue ?? "—"}`;
                  const val = parseFloat(overflowChemistry[oe.elementSymbol] || "");
                  const status = getSpecStatus(val, oe.minValue, oe.maxValue);
                  const sc = specClasses(status);
                  return (
                    <div className="space-y-1" key={oe.elementSymbol}>
                      <Label>{oe.elementName} ({oe.elementSymbol}) %</Label>
                      <Input
                        type="number"
                        step="0.0001"
                        value={overflowChemistry[oe.elementSymbol] || ""}
                        onChange={(e) => setOverflowChemistry({ ...overflowChemistry, [oe.elementSymbol]: e.target.value })}
                        data-testid={`input-edit-overflow-${oe.elementSymbol.toLowerCase()}`}
                        className={sc.input}
                      />
                      <p className={`text-xs ${sc.text}`}>{hint}</p>
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </div>
                  );
                })}
              </div>
            </TabsContent>
            <TabsContent value="mechanical" className="space-y-4 py-4">
              {!formData.materialGradeId && (
                <p className="text-sm text-muted-foreground">Select a material grade first to see required mechanical tests.</p>
              )}
              {selectedGrade && !selectedGrade.tensileTestRequired && !selectedGrade.hardnessTestRequired && !selectedGrade.impactTestRequired && (
                <p className="text-sm text-muted-foreground">No mechanical tests are required for this grade.</p>
              )}
              <div className="grid grid-cols-3 gap-4">
                {selectedGrade?.tensileTestRequired && (
                  <>
                    <div className="space-y-1">
                      <Label>Tensile Strength (MPa)</Label>
                      {(() => { const v = parseFloat(formData.tensileStrengthActual); const s = getSpecStatus(v, selectedGrade?.tensileStrengthMin, selectedGrade?.tensileStrengthMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.tensileStrengthActual} onChange={(e) => setFormData({ ...formData, tensileStrengthActual: e.target.value })} data-testid="input-edit-tensile" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.tensileStrengthMin ?? "—"} – {selectedGrade?.tensileStrengthMax ?? "—"} MPa</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Yield Strength (MPa)</Label>
                      {(() => { const v = parseFloat(formData.yieldStrengthActual); const s = getSpecStatus(v, selectedGrade?.yieldStrengthMin, selectedGrade?.yieldStrengthMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.yieldStrengthActual} onChange={(e) => setFormData({ ...formData, yieldStrengthActual: e.target.value })} data-testid="input-edit-yield" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.yieldStrengthMin ?? "—"} – {selectedGrade?.yieldStrengthMax ?? "—"} MPa</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Elongation (%)</Label>
                      {(() => { const v = parseFloat(formData.elongationActual); const s = getSpecStatus(v, selectedGrade?.elongationMin, selectedGrade?.elongationMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.01" value={formData.elongationActual} onChange={(e) => setFormData({ ...formData, elongationActual: e.target.value })} data-testid="input-edit-elongation" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.elongationMin ?? "—"} – {selectedGrade?.elongationMax ?? "—"} %</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                  </>
                )}
                {selectedGrade?.hardnessTestRequired && (
                  <>
                    <div className="space-y-1">
                      <Label>Hardness</Label>
                      {(() => { const v = parseFloat(formData.hardnessActual); const s = getSpecStatus(v, selectedGrade?.hardnessMin, selectedGrade?.hardnessMax); const sc = specClasses(s); return (<>
                        <Input type="number" step="0.1" value={formData.hardnessActual} onChange={(e) => setFormData({ ...formData, hardnessActual: e.target.value })} data-testid="input-edit-hardness" className={sc.input} />
                        <p className={`text-xs ${sc.text}`}>Spec: {selectedGrade?.hardnessMin ?? "—"} – {selectedGrade?.hardnessMax ?? "—"} {selectedGrade?.hardnessScale || ""}</p>
                        {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                      </>); })()}
                    </div>
                    <div className="space-y-1">
                      <Label>Hardness Scale</Label>
                      <Select value={formData.hardnessScale || selectedGrade?.hardnessScale || ""} onValueChange={(v) => setFormData({ ...formData, hardnessScale: v })}>
                        <SelectTrigger data-testid="select-edit-hardness-scale">
                          <SelectValue placeholder="Select scale" />
                        </SelectTrigger>
                        <SelectContent>
                          {HARDNESS_SCALES.map((scale) => (
                            <SelectItem key={scale} value={scale}>{scale}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedGrade?.hardnessScale && <p className="text-xs text-muted-foreground">Grade default: {selectedGrade.hardnessScale}</p>}
                    </div>
                  </>
                )}
                {selectedGrade?.impactTestRequired && (
                  <div className="space-y-1">
                    <Label>Impact Value (J)</Label>
                    {(() => { const v = parseFloat(formData.impactValueActual); const s = getSpecStatus(v, selectedGrade?.impactValueMin, null); const sc = specClasses(s); return (<>
                      <Input type="number" step="0.01" value={formData.impactValueActual} onChange={(e) => setFormData({ ...formData, impactValueActual: e.target.value })} data-testid="input-edit-impact" className={sc.input} />
                      <p className={`text-xs ${sc.text}`}>Spec min: {selectedGrade?.impactValueMin ?? "—"} J {selectedGrade?.impactTestTemp != null ? `at ${selectedGrade.impactTestTemp}°C` : ""}</p>
                      {sc.label && <p className={`text-xs ${sc.text}`}>{sc.label}</p>}
                    </>); })()}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-edit-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => selectedHeatNumber && updateMutation.mutate({ id: selectedHeatNumber.id, data: formData })}
              disabled={!formData.heatNumber || !formData.materialGradeId || updateMutation.isPending}
              data-testid="button-edit-save"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
