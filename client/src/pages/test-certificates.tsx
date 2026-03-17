import { usePermissions } from "@/hooks/use-permissions";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Search,
  RefreshCw,
  FileText,
  CheckCircle2,
  Send,
  Eye,
  Printer,
} from "lucide-react";
import type { TestCertificate, Product, Party, HeatNumber } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "APPROVED", label: "Approved" },
  { value: "ISSUED", label: "Issued" },
];

const supplyConditionOptions = [
  { value: "AS_FORGED", label: "As Forged" },
  { value: "NORMALIZED", label: "Normalized" },
  { value: "NORMALIZED_TEMPERED", label: "Normalized + Tempered" },
  { value: "QUENCHED_TEMPERED", label: "Quenched + Tempered" },
];

const en10204Options = [
  { value: "3.1", label: "3.1 - Inspection Certificate" },
  { value: "3.2", label: "3.2 - Inspection Certificate (Third-Party)" },
];

const CHEM_ELEMENTS = [
  { key: "chemC", name: "C (Carbon)", specMin: "carbonMin", specMax: "carbonMax" },
  { key: "chemMn", name: "Mn (Manganese)", specMin: "manganeseMin", specMax: "manganeseMax" },
  { key: "chemSi", name: "Si (Silicon)", specMin: "siliconMin", specMax: "siliconMax" },
  { key: "chemS", name: "S (Sulphur)", specMin: "sulphurMin", specMax: "sulphurMax" },
  { key: "chemP", name: "P (Phosphorus)", specMin: "phosphorusMin", specMax: "phosphorusMax" },
  { key: "chemCr", name: "Cr (Chromium)", specMin: "chromiumMin", specMax: "chromiumMax" },
  { key: "chemNi", name: "Ni (Nickel)", specMin: "nickelMin", specMax: "nickelMax" },
  { key: "chemMo", name: "Mo (Molybdenum)", specMin: "molybdenumMin", specMax: "molybdenumMax" },
  { key: "chemCu", name: "Cu (Copper)", specMin: "copperMin", specMax: "copperMax" },
  { key: "chemV", name: "V (Vanadium)", specMin: "vanadiumMin", specMax: "vanadiumMax" },
  { key: "chemAl", name: "Al (Aluminum)", specMin: "aluminumMin", specMax: "aluminumMax" },
  { key: "chemTi", name: "Ti (Titanium)", specMin: "titaniumMin", specMax: "titaniumMax" },
  { key: "chemNb", name: "Nb (Niobium)", specMin: "niobiumMin", specMax: "niobiumMax" },
  { key: "chemB", name: "B (Boron)", specMin: "boronMin", specMax: "boronMax" },
  { key: "chemN", name: "N (Nitrogen)", specMin: "nitrogenMin", specMax: "nitrogenMax" },
];

const MECH_PROPS = [
  { key: "mechTensile", name: "Tensile Strength (MPa)", specMin: "tensileStrengthMin", specMax: "tensileStrengthMax" },
  { key: "mechYield", name: "Yield Strength (MPa)", specMin: "yieldStrengthMin", specMax: "yieldStrengthMax" },
  { key: "mechElongation", name: "Elongation (%)", specMin: "elongationMin", specMax: "elongationMax" },
  { key: "mechReductionOfArea", name: "Reduction of Area (%)", specMin: "reductionOfAreaMin", specMax: "reductionOfAreaMax" },
  { key: "mechHardness", name: "Hardness", specMin: "hardnessMin", specMax: "hardnessMax" },
  { key: "mechImpactEnergy", name: "Impact Energy (J)", specMin: "impactValueMin", specMax: null },
];

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "APPROVED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Approved</Badge>;
    case "ISSUED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Issued</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

const defaultForm = {
  tcNumber: "",
  tcDate: format(new Date(), "yyyy-MM-dd"),
  customerId: "",
  productId: "",
  heatNumberId: "",
  invoiceNumber: "",
  drawingNumber: "",
  drawingRevision: "",
  partNumber: "",
  materialGradeId: "",
  materialSpec: "",
  en10204Type: "3.1",
  supplyCondition: "",
  mtcReference: "",
  pieceCount: "",
  weightKg: "",
  mechHardnessUnit: "HBW",
  inspectorName: "",
  inspectorDesignation: "",
  chemC: "", chemMn: "", chemSi: "", chemS: "", chemP: "",
  chemCr: "", chemNi: "", chemMo: "", chemCu: "", chemV: "",
  chemAl: "", chemTi: "", chemNb: "", chemB: "", chemN: "",
  mechTensile: "", mechYield: "", mechElongation: "",
  mechReductionOfArea: "", mechHardness: "", mechImpactEnergy: "",
};

export default function TestCertificatesPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [selectedTC, setSelectedTC] = useState<TestCertificate | null>(null);
  const [editingTC, setEditingTC] = useState<TestCertificate | null>(null);
  const [formData, setFormData] = useState({ ...defaultForm });
  const [gradeSpec, setGradeSpec] = useState<any>({});
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const { data: testCertificates, isLoading, refetch } = useQuery<TestCertificate[]>({
    queryKey: ["/api/qms/test-certificates"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];

  useEffect(() => {
    if (formData.heatNumberId && formData.productId) {
      fetch(`/api/qms/test-certificates/prepopulate?heatNumberId=${formData.heatNumberId}&productId=${formData.productId}`)
        .then(r => r.json())
        .then(data => {
          if (data.gradeSpec) setGradeSpec(data.gradeSpec);
          if (!editingTC) {
            const updates: any = {};
            if (data.chemistry) {
              for (const el of CHEM_ELEMENTS) {
                if (data.chemistry[el.key] && !formData[el.key as keyof typeof formData]) {
                  updates[el.key] = String(data.chemistry[el.key]);
                }
              }
            }
            if (data.mechanical) {
              for (const mp of MECH_PROPS) {
                const heatKey = mp.key;
                if (data.mechanical[heatKey] && !formData[heatKey as keyof typeof formData]) {
                  updates[heatKey] = String(data.mechanical[heatKey]);
                }
              }
            }
            if (data.mtcReference && !formData.mtcReference) updates.mtcReference = data.mtcReference;
            if (data.gradeSpec?.materialGradeId && !formData.materialGradeId) {
              updates.materialGradeId = data.gradeSpec.materialGradeId;
              updates.materialSpec = `${data.gradeSpec.gradeCode} / ${data.gradeSpec.specification || ''}`;
            }
            if (data.product) {
              if (data.product.drawingNumber && !formData.drawingNumber) updates.drawingNumber = data.product.drawingNumber;
              if (data.product.partNumber && !formData.partNumber) updates.partNumber = data.product.partNumber;
            }
            if (Object.keys(updates).length > 0) {
              setFormData(prev => ({ ...prev, ...updates }));
            }
          }
        })
        .catch(() => {});
    }
  }, [formData.heatNumberId, formData.productId]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof defaultForm) => {
      const payload: any = {
        ...data,
        quantity: data.weightKg ? parseFloat(data.weightKg) : null,
        pieceCount: data.pieceCount ? parseInt(data.pieceCount) : null,
        weightKg: data.weightKg || null,
        invoiceNumber: data.invoiceNumber || null,
        drawingNumber: data.drawingNumber || null,
        drawingRevision: data.drawingRevision || null,
        partNumber: data.partNumber || null,
        materialGradeId: data.materialGradeId || null,
        materialSpec: data.materialSpec || null,
        supplyCondition: data.supplyCondition || null,
        mtcReference: data.mtcReference || null,
        inspectorName: data.inspectorName || null,
        inspectorDesignation: data.inspectorDesignation || null,
        mechHardnessUnit: data.mechHardnessUnit || null,
      };
      for (const el of CHEM_ELEMENTS) {
        payload[el.key] = data[el.key as keyof typeof data] ? String(data[el.key as keyof typeof data]) : null;
      }
      for (const mp of MECH_PROPS) {
        if (mp.key === "mechHardness") continue;
        payload[mp.key] = data[mp.key as keyof typeof data] ? String(data[mp.key as keyof typeof data]) : null;
      }
      payload.mechHardness = data.mechHardness ? String(data.mechHardness) : null;
      payload.chemistryIncluded = true;
      payload.mechanicalIncluded = !!(data.mechTensile || data.mechYield || data.mechHardness);

      if (editingTC) {
        const res = await apiRequest("PUT", `/api/qms/test-certificates/${editingTC.id}`, payload);
        return await res.json();
      } else {
        const res = await apiRequest("POST", "/api/qms/test-certificates", payload);
        return await res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/test-certificates"] });
      setIsCreateOpen(false);
      setEditingTC(null);
      setFormData({ ...defaultForm });
      setGradeSpec({});
      toast({ title: editingTC ? "Test Certificate updated" : "Test Certificate created" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to save test certificate", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status, approvedBy, issuedDate }: { id: string; status: string; approvedBy?: string; issuedDate?: string }) => {
      await apiRequest("PATCH", `/api/qms/test-certificates/${id}/status`, { status, approvedBy, issuedDate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qms/test-certificates"] });
      toast({ title: "Status updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const filteredTCs = testCertificates?.filter(tc => {
    const matchesSearch =
      tc.tcNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.drawingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tc.partNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || tc.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const product = products?.find(p => p.id === id);
    return product ? (product.partNumber || product.partName || "-") : "-";
  };

  const getCustomerName = (id: string | null) => {
    if (!id || id === "UNKNOWN") return id === "UNKNOWN" ? "TBD" : "-";
    const customer = customers.find(c => c.id === id);
    return customer ? customer.shortName || customer.partyName : "-";
  };

  const getHeatNumber = (id: string | null) => {
    if (!id) return "-";
    const heat = heatNumbers?.find(h => h.id === id);
    return heat ? heat.heatNumber : "-";
  };

  const handleView = (tc: TestCertificate) => {
    setSelectedTC(tc);
    setIsViewOpen(true);
  };

  const handleEdit = (tc: TestCertificate) => {
    if (tc.status === "APPROVED" || tc.status === "ISSUED") return;
    setEditingTC(tc);
    const fd: any = { ...defaultForm };
    for (const key of Object.keys(defaultForm)) {
      const val = (tc as any)[key];
      if (val !== null && val !== undefined) fd[key] = String(val);
    }
    setFormData(fd);
    setIsCreateOpen(true);
    if (tc.heatNumberId) {
      fetch(`/api/qms/test-certificates/prepopulate?heatNumberId=${tc.heatNumberId}&productId=${tc.productId}`)
        .then(r => r.json())
        .then(data => { if (data.gradeSpec) setGradeSpec(data.gradeSpec); })
        .catch(() => {});
    }
  };

  const handlePrint = (tc: TestCertificate) => {
    setSelectedTC(tc);
    if (tc.heatNumberId) {
      fetch(`/api/qms/test-certificates/prepopulate?heatNumberId=${tc.heatNumberId}&productId=${tc.productId}`)
        .then(r => r.json())
        .then(data => { if (data.gradeSpec) setGradeSpec(data.gradeSpec); })
        .catch(() => {});
    }
    setIsPrintOpen(true);
  };

  const handlePrintAction = () => {
    window.print();
  };

  const handleNewTC = () => {
    setEditingTC(null);
    const tcNum = `TC-${Date.now().toString(36).toUpperCase()}`;
    setFormData({ ...defaultForm, tcNumber: tcNum });
    setGradeSpec({});
    setIsCreateOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Test Certificates</h1>
          <p className="text-muted-foreground">Generate and manage EN 10204 material test certificates</p>
        </div>
        {hasPermission("TEST_CERTIFICATES", "CREATE") && (
          <Button onClick={handleNewTC} data-testid="button-create-tc">
            <Plus className="w-4 h-4 mr-2" />
            New Test Certificate
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-total">{testCertificates?.length || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Certificates</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-draft">{testCertificates?.filter(tc => tc.status === "DRAFT").length || 0}</div><p className="text-xs text-muted-foreground mt-1">Draft</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-approved">{testCertificates?.filter(tc => tc.status === "APPROVED").length || 0}</div><p className="text-xs text-muted-foreground mt-1">Approved</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-xl font-bold" data-testid="stat-issued">{testCertificates?.filter(tc => tc.status === "ISSUED").length || 0}</div><p className="text-xs text-muted-foreground mt-1">Issued</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search certificates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-tc"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredTCs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No test certificates found</p>
            </div>
          ) : (
            <Table data-testid="table-test-certificates">
              <TableHeader>
                <TableRow>
                  <TableHead>TC Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Heat Number</TableHead>
                  <TableHead>Drawing</TableHead>
                  <TableHead>EN 10204</TableHead>
                  <TableHead>Supply Condition</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTCs.map((tc) => (
                  <TableRow key={tc.id} data-testid={`row-tc-${tc.id}`}>
                    <TableCell className="font-medium font-mono text-sm" data-testid={`text-tc-number-${tc.id}`}>
                      {tc.tcNumber}
                    </TableCell>
                    <TableCell>
                      {tc.tcDate ? format(new Date(tc.tcDate), "dd MMM yyyy") : "-"}
                    </TableCell>
                    <TableCell>{getCustomerName(tc.customerId)}</TableCell>
                    <TableCell>{getProductName(tc.productId)}</TableCell>
                    <TableCell className="font-mono text-sm">{getHeatNumber(tc.heatNumberId)}</TableCell>
                    <TableCell className="text-sm">{tc.drawingNumber || "-"}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{tc.en10204Type || "3.1"}</Badge></TableCell>
                    <TableCell className="text-sm">{tc.supplyCondition ? supplyConditionOptions.find(o => o.value === tc.supplyCondition)?.label || tc.supplyCondition : "-"}</TableCell>
                    <TableCell>{getStatusBadge(tc.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleView(tc)} title="View" data-testid={`button-view-${tc.id}`}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handlePrint(tc)} title="Print" data-testid={`button-print-${tc.id}`}>
                          <Printer className="w-4 h-4" />
                        </Button>
                        {tc.status === "DRAFT" && hasPermission("TEST_CERTIFICATES", "UPDATE") && (
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(tc)} title="Edit" data-testid={`button-edit-${tc.id}`}>
                            <FileText className="w-4 h-4" />
                          </Button>
                        )}
                        {tc.status === "DRAFT" && (
                          <Button variant="ghost" size="icon" className="text-blue-600" onClick={() => statusMutation.mutate({ id: tc.id, status: "APPROVED", approvedBy: "QMS Admin" })} title="Approve" data-testid={`button-approve-${tc.id}`}>
                            <CheckCircle2 className="w-4 h-4" />
                          </Button>
                        )}
                        {tc.status === "APPROVED" && (
                          <Button variant="ghost" size="icon" className="text-green-600" onClick={() => statusMutation.mutate({ id: tc.id, status: "ISSUED", issuedDate: format(new Date(), "yyyy-MM-dd") })} title="Issue" data-testid={`button-issue-${tc.id}`}>
                            <Send className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => { if (!open) { setIsCreateOpen(false); setEditingTC(null); } else setIsCreateOpen(true); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingTC ? "Edit Test Certificate" : "Create Test Certificate"}</DialogTitle>
            <DialogDescription>EN 10204 Type 3.1 Material Test Certificate</DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-6 pb-4">
              {/* Header Fields */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>TC Number *</Label>
                  <Input value={formData.tcNumber} onChange={e => setFormData({ ...formData, tcNumber: e.target.value })} data-testid="input-tc-number" />
                </div>
                <div className="space-y-2">
                  <Label>TC Date</Label>
                  <Input type="date" value={formData.tcDate} onChange={e => setFormData({ ...formData, tcDate: e.target.value })} data-testid="input-tc-date" />
                </div>
                <div className="space-y-2">
                  <Label>EN 10204 Type</Label>
                  <Select value={formData.en10204Type} onValueChange={v => setFormData({ ...formData, en10204Type: v })}>
                    <SelectTrigger data-testid="select-en10204"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {en10204Options.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Customer *</Label>
                  <Select value={formData.customerId || "_none"} onValueChange={v => setFormData({ ...formData, customerId: v === "_none" ? "" : v })}>
                    <SelectTrigger data-testid="select-customer"><SelectValue placeholder="Select customer" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">Select...</SelectItem>
                      {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Product *</Label>
                  <Select value={formData.productId || "_none"} onValueChange={v => setFormData({ ...formData, productId: v === "_none" ? "" : v })}>
                    <SelectTrigger data-testid="select-product"><SelectValue placeholder="Select product" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">Select...</SelectItem>
                      {products?.map(p => <SelectItem key={p.id} value={p.id}>{p.partNumber} - {p.partName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Heat Number *</Label>
                  <Select value={formData.heatNumberId || "_none"} onValueChange={v => setFormData({ ...formData, heatNumberId: v === "_none" ? "" : v })}>
                    <SelectTrigger data-testid="select-heat-number"><SelectValue placeholder="Select heat" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">Select...</SelectItem>
                      {heatNumbers?.map(h => <SelectItem key={h.id} value={h.id}>{h.heatNumber}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Part / Drawing / Material */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Drawing Number</Label>
                  <Input value={formData.drawingNumber} onChange={e => setFormData({ ...formData, drawingNumber: e.target.value })} data-testid="input-drawing-number" />
                </div>
                <div className="space-y-2">
                  <Label>Drawing Revision</Label>
                  <Input value={formData.drawingRevision} onChange={e => setFormData({ ...formData, drawingRevision: e.target.value })} data-testid="input-drawing-revision" />
                </div>
                <div className="space-y-2">
                  <Label>Part Number</Label>
                  <Input value={formData.partNumber} onChange={e => setFormData({ ...formData, partNumber: e.target.value })} data-testid="input-part-number" />
                </div>
                <div className="space-y-2">
                  <Label>Material Spec</Label>
                  <Input value={formData.materialSpec} onChange={e => setFormData({ ...formData, materialSpec: e.target.value })} placeholder="e.g. EN 19 / IS 4367" data-testid="input-material-spec" />
                </div>
                <div className="space-y-2">
                  <Label>MTC Reference</Label>
                  <Input value={formData.mtcReference} onChange={e => setFormData({ ...formData, mtcReference: e.target.value })} data-testid="input-mtc-reference" />
                </div>
                <div className="space-y-2">
                  <Label>Supply Condition</Label>
                  <Select value={formData.supplyCondition || "_none"} onValueChange={v => setFormData({ ...formData, supplyCondition: v === "_none" ? "" : v })}>
                    <SelectTrigger data-testid="select-supply-condition"><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">Select...</SelectItem>
                      {supplyConditionOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Piece Count</Label>
                  <Input type="number" value={formData.pieceCount} onChange={e => setFormData({ ...formData, pieceCount: e.target.value })} data-testid="input-piece-count" />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input type="number" step="0.01" value={formData.weightKg} onChange={e => setFormData({ ...formData, weightKg: e.target.value })} data-testid="input-weight-kg" />
                </div>
                <div className="space-y-2">
                  <Label>Invoice Number</Label>
                  <Input value={formData.invoiceNumber} onChange={e => setFormData({ ...formData, invoiceNumber: e.target.value })} data-testid="input-invoice-number" />
                </div>
              </div>

              <Separator />

              {/* Chemistry Table */}
              <div>
                <h3 className="font-semibold mb-3" data-testid="section-chemistry">Chemical Composition (%)</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[160px]">Element</TableHead>
                      <TableHead className="w-[100px]">Spec Min</TableHead>
                      <TableHead className="w-[100px]">Spec Max</TableHead>
                      <TableHead className="w-[120px]">Actual</TableHead>
                      <TableHead className="w-[80px]">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {CHEM_ELEMENTS.map(el => {
                      const specMin = gradeSpec[el.specMin] ? parseFloat(gradeSpec[el.specMin]) : null;
                      const specMax = gradeSpec[el.specMax] ? parseFloat(gradeSpec[el.specMax]) : null;
                      const actual = formData[el.key as keyof typeof formData] ? parseFloat(formData[el.key as keyof typeof formData] as string) : null;
                      const inSpec = actual !== null && (
                        (specMin === null || actual >= specMin) &&
                        (specMax === null || actual <= specMax)
                      );
                      const hasSpec = specMin !== null || specMax !== null;

                      return (
                        <TableRow key={el.key}>
                          <TableCell className="font-medium text-sm">{el.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{specMin !== null ? specMin.toFixed(4) : "-"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{specMax !== null ? specMax.toFixed(4) : "-"}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.0001"
                              value={formData[el.key as keyof typeof formData]}
                              onChange={e => setFormData({ ...formData, [el.key]: e.target.value })}
                              className="h-8"
                              data-testid={`input-${el.key}`}
                            />
                          </TableCell>
                          <TableCell>
                            {actual !== null && hasSpec ? (
                              inSpec ?
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs">OK</Badge> :
                                <Badge variant="destructive" className="text-xs">OOS</Badge>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Mechanical Properties Table */}
              <div>
                <h3 className="font-semibold mb-3" data-testid="section-mechanical">Mechanical Properties</h3>
                <div className="mb-3 flex items-center gap-4">
                  <Label className="text-sm">Hardness Unit:</Label>
                  <Select value={formData.mechHardnessUnit} onValueChange={v => setFormData({ ...formData, mechHardnessUnit: v })}>
                    <SelectTrigger className="w-32" data-testid="select-hardness-unit"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HBW">HBW (Brinell)</SelectItem>
                      <SelectItem value="HRC">HRC (Rockwell)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">Property</TableHead>
                      <TableHead className="w-[100px]">Spec Min</TableHead>
                      <TableHead className="w-[100px]">Spec Max</TableHead>
                      <TableHead className="w-[120px]">Actual</TableHead>
                      <TableHead className="w-[80px]">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MECH_PROPS.map(mp => {
                      const specMin = mp.specMin && gradeSpec[mp.specMin] ? parseFloat(gradeSpec[mp.specMin]) : null;
                      const specMax = mp.specMax && gradeSpec[mp.specMax] ? parseFloat(gradeSpec[mp.specMax]) : null;
                      const actual = formData[mp.key as keyof typeof formData] ? parseFloat(formData[mp.key as keyof typeof formData] as string) : null;
                      const inSpec = actual !== null && (
                        (specMin === null || actual >= specMin) &&
                        (specMax === null || actual <= specMax)
                      );
                      const hasSpec = specMin !== null || specMax !== null;

                      return (
                        <TableRow key={mp.key}>
                          <TableCell className="font-medium text-sm">
                            {mp.key === "mechHardness" ? `Hardness (${formData.mechHardnessUnit})` : mp.name}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{specMin !== null ? specMin.toString() : "-"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{specMax !== null ? specMax.toString() : "-"}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              value={formData[mp.key as keyof typeof formData]}
                              onChange={e => setFormData({ ...formData, [mp.key]: e.target.value })}
                              className="h-8"
                              data-testid={`input-${mp.key}`}
                            />
                          </TableCell>
                          <TableCell>
                            {actual !== null && hasSpec ? (
                              inSpec ?
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs">OK</Badge> :
                                <Badge variant="destructive" className="text-xs">OOS</Badge>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Inspector */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Inspector Name</Label>
                  <Input value={formData.inspectorName} onChange={e => setFormData({ ...formData, inspectorName: e.target.value })} data-testid="input-inspector-name" />
                </div>
                <div className="space-y-2">
                  <Label>Inspector Designation</Label>
                  <Input value={formData.inspectorDesignation} onChange={e => setFormData({ ...formData, inspectorDesignation: e.target.value })} data-testid="input-inspector-designation" />
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateOpen(false); setEditingTC(null); }} data-testid="button-cancel">Cancel</Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.tcNumber || !formData.customerId || !formData.productId || !formData.heatNumberId}
              data-testid="button-submit-tc"
            >
              {createMutation.isPending ? "Saving..." : (editingTC ? "Update Certificate" : "Create Certificate")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Test Certificate Details</DialogTitle>
            <DialogDescription>Certificate: {selectedTC?.tcNumber}</DialogDescription>
          </DialogHeader>
          {selectedTC && (
            <ScrollArea className="flex-1">
              <div className="space-y-6 pr-4">
                <div className="flex items-center justify-between">
                  <div>{getStatusBadge(selectedTC.status)}</div>
                  <Badge variant="outline">{selectedTC.en10204Type || "3.1"}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><span className="text-sm text-muted-foreground">TC Number</span><p className="font-medium font-mono">{selectedTC.tcNumber}</p></div>
                  <div><span className="text-sm text-muted-foreground">Date</span><p className="font-medium">{selectedTC.tcDate ? format(new Date(selectedTC.tcDate), "dd MMM yyyy") : "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">Customer</span><p className="font-medium">{getCustomerName(selectedTC.customerId)}</p></div>
                  <div><span className="text-sm text-muted-foreground">Product</span><p className="font-medium">{getProductName(selectedTC.productId)}</p></div>
                  <div><span className="text-sm text-muted-foreground">Heat Number</span><p className="font-medium font-mono">{getHeatNumber(selectedTC.heatNumberId)}</p></div>
                  <div><span className="text-sm text-muted-foreground">Drawing</span><p className="font-medium">{selectedTC.drawingNumber || "-"} {selectedTC.drawingRevision ? `Rev. ${selectedTC.drawingRevision}` : ""}</p></div>
                  <div><span className="text-sm text-muted-foreground">Material Spec</span><p className="font-medium">{selectedTC.materialSpec || "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">Supply Condition</span><p className="font-medium">{selectedTC.supplyCondition ? supplyConditionOptions.find(o => o.value === selectedTC.supplyCondition)?.label || selectedTC.supplyCondition : "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">MTC Reference</span><p className="font-medium">{selectedTC.mtcReference || "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">Pieces</span><p className="font-medium">{selectedTC.pieceCount || "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">Weight (kg)</span><p className="font-medium">{selectedTC.weightKg || "-"}</p></div>
                  <div><span className="text-sm text-muted-foreground">Invoice</span><p className="font-medium">{selectedTC.invoiceNumber || "-"}</p></div>
                </div>

                {selectedTC.chemistryIncluded && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold mb-2">Chemical Composition (%)</h4>
                      <div className="grid grid-cols-5 gap-2 text-sm">
                        {CHEM_ELEMENTS.map(el => {
                          const val = (selectedTC as any)[el.key];
                          if (!val) return null;
                          return (
                            <div key={el.key} className="flex justify-between border rounded-md p-2">
                              <span className="text-muted-foreground">{el.name.split(" ")[0]}</span>
                              <span className="font-mono font-medium">{parseFloat(val).toFixed(4)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {selectedTC.mechanicalIncluded && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold mb-2">Mechanical Properties</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        {MECH_PROPS.map(mp => {
                          const val = (selectedTC as any)[mp.key];
                          if (!val) return null;
                          return (
                            <div key={mp.key} className="flex justify-between border rounded-md p-2">
                              <span className="text-muted-foreground">{mp.name}</span>
                              <span className="font-mono font-medium">{val}</span>
                            </div>
                          );
                        })}
                        {selectedTC.mechHardnessUnit && (
                          <div className="flex justify-between border rounded-md p-2">
                            <span className="text-muted-foreground">Hardness Unit</span>
                            <span className="font-mono font-medium">{selectedTC.mechHardnessUnit}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {(selectedTC.inspectorName || selectedTC.approvedBy || selectedTC.issuedDate) && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-3 gap-4">
                      {selectedTC.inspectorName && <div><span className="text-sm text-muted-foreground">Inspector</span><p className="font-medium">{selectedTC.inspectorName}</p><p className="text-sm text-muted-foreground">{selectedTC.inspectorDesignation}</p></div>}
                      {selectedTC.approvedBy && <div><span className="text-sm text-muted-foreground">Approved By</span><p className="font-medium">{selectedTC.approvedBy}</p><p className="text-sm text-muted-foreground">{selectedTC.approvedDate ? format(new Date(selectedTC.approvedDate), "dd MMM yyyy") : ""}</p></div>}
                      {selectedTC.issuedDate && <div><span className="text-sm text-muted-foreground">Issued Date</span><p className="font-medium">{format(new Date(selectedTC.issuedDate), "dd MMM yyyy")}</p></div>}
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            {selectedTC?.status === "DRAFT" && (
              <Button variant="outline" onClick={() => { setIsViewOpen(false); if (selectedTC) handleEdit(selectedTC); }} data-testid="button-edit-from-view">
                Edit
              </Button>
            )}
            {selectedTC?.status === "APPROVED" && (
              <Button variant="outline" onClick={() => statusMutation.mutate({ id: selectedTC.id, status: "DRAFT" })} data-testid="button-revert-draft">
                Revert to Draft
              </Button>
            )}
            <Button variant="outline" onClick={() => { setIsViewOpen(false); if (selectedTC) handlePrint(selectedTC); }} data-testid="button-print-from-view">
              <Printer className="w-4 h-4 mr-2" />Print
            </Button>
            <Button variant="outline" onClick={() => setIsViewOpen(false)} data-testid="button-close-view">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Dialog */}
      <Dialog open={isPrintOpen} onOpenChange={setIsPrintOpen}>
        <DialogContent className="max-w-4xl max-h-[95vh] overflow-hidden flex flex-col">
          <DialogHeader className="print:hidden">
            <DialogTitle>Print Test Certificate</DialogTitle>
            <DialogDescription>Preview and print EN 10204 certificate</DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1">
            {selectedTC && (
              <div ref={printRef} className="p-6 bg-white dark:bg-white text-black print:p-0" id="tc-print-area" data-testid="tc-print-view">
                <style>{`
                  @media print {
                    body * { visibility: hidden; }
                    #tc-print-area, #tc-print-area * { visibility: visible; }
                    #tc-print-area { position: absolute; left: 0; top: 0; width: 100%; }
                    .print\\:hidden { display: none !important; }
                  }
                `}</style>
                {/* Letterhead */}
                <div className="text-center border-b-2 border-black pb-4 mb-4">
                  <h1 className="text-2xl font-bold">OMMI FORGE PVT. LTD.</h1>
                  <p className="text-sm">Material Test Certificate as per EN 10204 Type {selectedTC.en10204Type || "3.1"}</p>
                </div>

                {/* Certificate Details */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mb-4">
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Certificate No:</span>
                    <span className="font-mono">{selectedTC.tcNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Date:</span>
                    <span>{selectedTC.tcDate ? format(new Date(selectedTC.tcDate), "dd-MMM-yyyy") : "-"}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Customer:</span>
                    <span>{getCustomerName(selectedTC.customerId)}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Invoice No:</span>
                    <span>{selectedTC.invoiceNumber || "-"}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Drawing No:</span>
                    <span>{selectedTC.drawingNumber || "-"} {selectedTC.drawingRevision ? `Rev. ${selectedTC.drawingRevision}` : ""}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Part No:</span>
                    <span>{selectedTC.partNumber || getProductName(selectedTC.productId)}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Material Grade:</span>
                    <span>{selectedTC.materialSpec || "-"}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Heat/Melt No:</span>
                    <span className="font-mono">{getHeatNumber(selectedTC.heatNumberId)}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">MTC Reference:</span>
                    <span>{selectedTC.mtcReference || "-"}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Supply Condition:</span>
                    <span>{selectedTC.supplyCondition ? supplyConditionOptions.find(o => o.value === selectedTC.supplyCondition)?.label || selectedTC.supplyCondition : "-"}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 py-1">
                    <span className="font-semibold">Quantity:</span>
                    <span>{selectedTC.pieceCount || "-"} pcs / {selectedTC.weightKg || "-"} kg</span>
                  </div>
                </div>

                {/* Chemistry Table */}
                <div className="mb-4">
                  <h3 className="font-bold text-sm mb-2 border-b border-black pb-1">CHEMICAL COMPOSITION (%)</h3>
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-400 p-1 text-left">Element</th>
                        <th className="border border-gray-400 p-1 text-center">Spec Min</th>
                        <th className="border border-gray-400 p-1 text-center">Spec Max</th>
                        <th className="border border-gray-400 p-1 text-center font-bold">Actual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CHEM_ELEMENTS.map(el => {
                        const actual = (selectedTC as any)[el.key];
                        const specMin = gradeSpec[el.specMin];
                        const specMax = gradeSpec[el.specMax];
                        if (!actual && !specMin && !specMax) return null;
                        return (
                          <tr key={el.key}>
                            <td className="border border-gray-400 p-1 font-medium">{el.name}</td>
                            <td className="border border-gray-400 p-1 text-center">{specMin ? parseFloat(specMin).toFixed(4) : "-"}</td>
                            <td className="border border-gray-400 p-1 text-center">{specMax ? parseFloat(specMax).toFixed(4) : "-"}</td>
                            <td className="border border-gray-400 p-1 text-center font-bold">{actual ? parseFloat(actual).toFixed(4) : "-"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mechanical Properties Table */}
                {selectedTC.mechanicalIncluded && (
                  <div className="mb-4">
                    <h3 className="font-bold text-sm mb-2 border-b border-black pb-1">MECHANICAL PROPERTIES</h3>
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="border border-gray-400 p-1 text-left">Property</th>
                          <th className="border border-gray-400 p-1 text-center">Spec Min</th>
                          <th className="border border-gray-400 p-1 text-center">Spec Max</th>
                          <th className="border border-gray-400 p-1 text-center font-bold">Actual</th>
                        </tr>
                      </thead>
                      <tbody>
                        {MECH_PROPS.map(mp => {
                          const actual = (selectedTC as any)[mp.key];
                          if (!actual) return null;
                          const specMin = mp.specMin ? gradeSpec[mp.specMin] : null;
                          const specMax = mp.specMax ? gradeSpec[mp.specMax] : null;
                          return (
                            <tr key={mp.key}>
                              <td className="border border-gray-400 p-1 font-medium">
                                {mp.key === "mechHardness" ? `Hardness (${selectedTC.mechHardnessUnit || "HBW"})` : mp.name}
                              </td>
                              <td className="border border-gray-400 p-1 text-center">{specMin || "-"}</td>
                              <td className="border border-gray-400 p-1 text-center">{specMax || "-"}</td>
                              <td className="border border-gray-400 p-1 text-center font-bold">{actual}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* QR Code placeholder + Signature Block */}
                <div className="flex justify-between items-end mt-8 pt-4 border-t border-black">
                  <div className="text-center">
                    <div className="w-24 h-24 border-2 border-gray-400 flex items-center justify-center text-xs text-gray-500 mb-1">
                      QR: {selectedTC.tcNumber}
                    </div>
                    <p className="text-xs text-gray-500">Scan to verify</p>
                  </div>
                  <div className="text-center">
                    <div className="w-48 border-b border-black mb-1 h-12"></div>
                    <p className="font-semibold text-sm">{selectedTC.inspectorName || "_______________"}</p>
                    <p className="text-xs text-gray-600">{selectedTC.inspectorDesignation || "Quality Inspector"}</p>
                    <p className="text-xs text-gray-600">Ommi Forge Pvt. Ltd.</p>
                  </div>
                  <div className="text-center">
                    <div className="w-48 border-b border-black mb-1 h-12"></div>
                    <p className="font-semibold text-sm">{selectedTC.approvedBy || "_______________"}</p>
                    <p className="text-xs text-gray-600">QA Manager</p>
                    <p className="text-xs text-gray-600">Ommi Forge Pvt. Ltd.</p>
                  </div>
                </div>

                <div className="text-center text-xs text-gray-500 mt-6 border-t pt-2">
                  This is a computer-generated certificate. EN 10204 Type {selectedTC.en10204Type || "3.1"}.
                </div>
              </div>
            )}
          </ScrollArea>
          <DialogFooter className="print:hidden">
            <Button variant="outline" onClick={() => setIsPrintOpen(false)}>Close</Button>
            <Button onClick={handlePrintAction} data-testid="button-print-action">
              <Printer className="w-4 h-4 mr-2" />Print Certificate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
