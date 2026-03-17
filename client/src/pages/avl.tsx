import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck, Search, RefreshCw, AlertTriangle, CheckCircle2, Clock, History, Plus, Star } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { Party } from "@shared/schema";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AVLSupplier {
  id: string;
  supplierId: string;
  qualificationStatus: "PENDING" | "TRIAL_ORDER" | "SAMPLE_APPROVED" | "QUALIFIED" | "SUSPENDED" | "DISQUALIFIED";
  overallScore: number | null;
  qualityScore: number | null;
  deliveryScore: number | null;
  commercialScore: number | null;
  technicalScore: number | null;
  auditRating: string | null;
  lastAuditDate: string | null;
  nextAuditDue: string | null;
  iso9001Expiry: string | null;
  iatf16949Expiry: string | null;
  qualificationDate: string | null;
  requalificationDue: string | null;
  remarks: string | null;
}

interface AvlAuditLog {
  id: string;
  supplierId: string;
  auditDate: string;
  auditType: string;
  rating: string;
  findings: string;
  conductedBy: string;
}

const statusConfig: Record<string, { color: string; label: string }> = {
  PENDING: { color: "bg-muted text-muted-foreground", label: "Pending" },
  TRIAL_ORDER: { color: "bg-blue-100 text-blue-800", label: "Trial Order" },
  SAMPLE_APPROVED: { color: "bg-purple-100 text-purple-800", label: "Sample Approved" },
  QUALIFIED: { color: "bg-green-100 text-green-800", label: "Qualified" },
  SUSPENDED: { color: "bg-amber-100 text-amber-800", label: "Suspended" },
  DISQUALIFIED: { color: "bg-red-100 text-red-800", label: "Disqualified" },
};

const qualStatuses = ["PENDING", "TRIAL_ORDER", "SAMPLE_APPROVED", "QUALIFIED", "SUSPENDED", "DISQUALIFIED"];

export default function AVLPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [isRequalOpen, setIsRequalOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [selectedAvl, setSelectedAvl] = useState<AVLSupplier | null>(null);
  const { toast } = useToast();

  // Enroll form state
  const [enrollSupplierId, setEnrollSupplierId] = useState("");
  const [enrollStatus, setEnrollStatus] = useState("PENDING");
  const [enrollIso, setEnrollIso] = useState("");
  const [enrollIatf, setEnrollIatf] = useState("");
  const [enrollRemarks, setEnrollRemarks] = useState("");

  // Re-qualify form state
  const [rqStatus, setRqStatus] = useState("");
  const [rqQualityScore, setRqQualityScore] = useState("");
  const [rqDeliveryScore, setRqDeliveryScore] = useState("");
  const [rqCommercialScore, setRqCommercialScore] = useState("");
  const [rqTechnicalScore, setRqTechnicalScore] = useState("");
  const [rqAuditRating, setRqAuditRating] = useState("");
  const [rqLastAudit, setRqLastAudit] = useState("");
  const [rqNextAudit, setRqNextAudit] = useState("");
  const [rqRequalDue, setRqRequalDue] = useState("");
  const [rqRemarks, setRqRemarks] = useState("");

  const { data: avlRecords, isLoading, refetch } = useQuery<AVLSupplier[]>({
    queryKey: ["/api/scm/avl"],
  });

  const { data: certAlerts } = useQuery<AVLSupplier[]>({
    queryKey: ["/api/scm/avl/cert-alerts"],
  });

  const { data: parties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });

  const { data: auditLogs } = useQuery<AvlAuditLog[]>({
    queryKey: [`/api/scm/avl/${selectedAvl?.supplierId}/audit-log`],
    enabled: !!selectedAvl?.supplierId && isAuditOpen,
  });

  const enrolledSupplierIds = new Set(avlRecords?.map(a => a.supplierId) || []);
  const suppliers = parties?.filter(p => p.isSupplier && p.isActive) || [];
  const unenrolledSuppliers = suppliers.filter(s => !enrolledSupplierIds.has(s.id));

  const enrollMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/avl", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/avl"] });
      setIsEnrollOpen(false);
      setEnrollSupplierId(""); setEnrollStatus("PENDING"); setEnrollIso(""); setEnrollIatf(""); setEnrollRemarks("");
      toast({ title: "Supplier Enrolled", description: "Supplier added to AVL." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const requalMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PATCH", `/api/scm/avl/${id}/qualify`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/avl"] });
      setIsRequalOpen(false);
      toast({ title: "Qualification Updated" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function openRequalify(avl: AVLSupplier) {
    setSelectedAvl(avl);
    setRqStatus(avl.qualificationStatus);
    setRqQualityScore(String(avl.qualityScore || ""));
    setRqDeliveryScore(String(avl.deliveryScore || ""));
    setRqCommercialScore(String(avl.commercialScore || ""));
    setRqTechnicalScore(String(avl.technicalScore || ""));
    setRqAuditRating(avl.auditRating || "");
    setRqLastAudit(avl.lastAuditDate || "");
    setRqNextAudit(avl.nextAuditDue || "");
    setRqRequalDue(avl.requalificationDue || "");
    setRqRemarks(avl.remarks || "");
    setIsRequalOpen(true);
  }

  function handleRequalify() {
    if (!selectedAvl) return;
    requalMutation.mutate({
      id: selectedAvl.id,
      data: {
        qualificationStatus: rqStatus,
        qualityScore: rqQualityScore ? Number(rqQualityScore) : undefined,
        deliveryScore: rqDeliveryScore ? Number(rqDeliveryScore) : undefined,
        commercialScore: rqCommercialScore ? Number(rqCommercialScore) : undefined,
        technicalScore: rqTechnicalScore ? Number(rqTechnicalScore) : undefined,
        auditRating: rqAuditRating || null,
        lastAuditDate: rqLastAudit || null,
        nextAuditDue: rqNextAudit || null,
        requalificationDue: rqRequalDue || null,
        remarks: rqRemarks || null,
        qualifiedBy: "admin",
        qualificationDate: new Date().toISOString().split("T")[0],
      },
    });
  }

  const filteredAvl = avlRecords?.filter(a => {
    const supplier = parties?.find(p => p.id === a.supplierId);
    return !searchTerm || supplier?.partyName.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const qualifiedCount = avlRecords?.filter(a => a.qualificationStatus === "QUALIFIED").length || 0;
  const suspendedCount = avlRecords?.filter(a => a.qualificationStatus === "SUSPENDED").length || 0;
  const certAlertCount = certAlerts?.length || 0;

  const getDaysToExpiry = (dateStr: string | null) => {
    if (!dateStr) return null;
    try { return differenceInDays(new Date(dateStr), new Date()); } catch { return null; }
  };

  const getExpiryBadge = (days: number | null) => {
    if (days === null) return null;
    if (days < 0) return <Badge className="bg-red-100 text-red-800 text-[10px]">EXPIRED</Badge>;
    if (days < 30) return <Badge className="bg-amber-100 text-amber-800 text-[10px]">{days}d</Badge>;
    return <Badge className="bg-green-100 text-green-800 text-[10px]">{days}d</Badge>;
  };

  const getScoreColor = (score: number | null) => {
    if (!score) return "text-muted-foreground";
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Approved Vendor List (AVL)</h1>
          <p className="text-muted-foreground">Manage supplier qualification and compliance audits</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />Refresh
          </Button>
          <Button size="sm" onClick={() => setIsEnrollOpen(true)} data-testid="button-enroll-supplier">
            <Plus className="w-4 h-4 mr-2" />Enroll Supplier
          </Button>
        </div>
      </div>

      {/* Cert Alert Banner */}
      {certAlertCount > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-900/10" data-testid="cert-alert-banner">
          <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-400">
            {certAlertCount} supplier(s) have certifications expiring within 60 days. Review immediately.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-green-600" data-testid="stat-qualified">{qualifiedCount}</div><p className="text-xs text-muted-foreground mt-1">Qualified Suppliers</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-amber-600" data-testid="stat-suspended">{suspendedCount}</div><p className="text-xs text-muted-foreground mt-1">Suspended</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-red-600" data-testid="stat-cert-alerts">{certAlertCount}</div><p className="text-xs text-muted-foreground mt-1">Cert Expiry Alerts</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search suppliers..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-avl">
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Overall Score</TableHead>
                <TableHead>ISO 9001</TableHead>
                <TableHead>IATF 16949</TableHead>
                <TableHead>Last Audit</TableHead>
                <TableHead>Next Requalification</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filteredAvl.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No suppliers in AVL</TableCell></TableRow>
              ) : filteredAvl.map(avl => {
                const supplier = parties?.find(p => p.id === avl.supplierId);
                const sc = statusConfig[avl.qualificationStatus] || statusConfig["PENDING"];
                const isoDays = getDaysToExpiry(avl.iso9001Expiry);
                const iatfDays = getDaysToExpiry(avl.iatf16949Expiry);
                return (
                  <TableRow key={avl.id} data-testid={`row-avl-${avl.id}`}>
                    <TableCell className="font-medium">{supplier?.partyName || avl.supplierId}</TableCell>
                    <TableCell><Badge className={sc.color}>{sc.label}</Badge></TableCell>
                    <TableCell>
                      {avl.overallScore ? (
                        <div className="flex items-center gap-2">
                          <span className={cn("font-bold text-sm", getScoreColor(avl.overallScore))}>{avl.overallScore}</span>
                          <Progress value={avl.overallScore} className="h-1.5 w-16" />
                        </div>
                      ) : <span className="text-muted-foreground text-sm">-</span>}
                    </TableCell>
                    <TableCell>{avl.iso9001Expiry ? <div className="flex items-center gap-1"><span className="text-xs">{format(new Date(avl.iso9001Expiry), "MMM-yy")}</span>{getExpiryBadge(isoDays)}</div> : "-"}</TableCell>
                    <TableCell>{avl.iatf16949Expiry ? <div className="flex items-center gap-1"><span className="text-xs">{format(new Date(avl.iatf16949Expiry), "MMM-yy")}</span>{getExpiryBadge(iatfDays)}</div> : "-"}</TableCell>
                    <TableCell>{avl.lastAuditDate ? format(new Date(avl.lastAuditDate), "dd-MMM-yyyy") : "-"}</TableCell>
                    <TableCell>{avl.requalificationDue ? format(new Date(avl.requalificationDue), "dd-MMM-yyyy") : "-"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="outline" onClick={() => openRequalify(avl)} data-testid={`button-requalify-${avl.id}`}>
                          <Star className="h-3 w-3 mr-1" />Re-qualify
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedAvl(avl); setIsAuditOpen(true); }} data-testid={`button-audit-log-${avl.id}`}>
                          <History className="h-3 w-3 mr-1" />Audit Log
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Enroll Dialog */}
      <Dialog open={isEnrollOpen} onOpenChange={setIsEnrollOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enroll Supplier in AVL</DialogTitle>
            <DialogDescription>Add a new supplier to the Approved Vendor List.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Supplier <span className="text-destructive">*</span></Label>
              <Select value={enrollSupplierId} onValueChange={setEnrollSupplierId} data-testid="select-enroll-supplier">
                <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                <SelectContent>
                  {unenrolledSuppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.partyName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Initial Qualification Status</Label>
              <Select value={enrollStatus} onValueChange={setEnrollStatus} data-testid="select-enroll-status">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {qualStatuses.slice(0, 4).map(s => <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>ISO 9001 Expiry</Label>
                <Input type="date" value={enrollIso} onChange={e => setEnrollIso(e.target.value)} data-testid="input-iso-expiry" />
              </div>
              <div className="space-y-2">
                <Label>IATF 16949 Expiry</Label>
                <Input type="date" value={enrollIatf} onChange={e => setEnrollIatf(e.target.value)} data-testid="input-iatf-expiry" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea value={enrollRemarks} onChange={e => setEnrollRemarks(e.target.value)} placeholder="Initial assessment notes..." data-testid="textarea-enroll-remarks" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEnrollOpen(false)}>Cancel</Button>
            <Button
              onClick={() => enrollMutation.mutate({
                supplierId: enrollSupplierId,
                qualificationStatus: enrollStatus,
                iso9001Expiry: enrollIso || null,
                iatf16949Expiry: enrollIatf || null,
                remarks: enrollRemarks || null,
              })}
              disabled={!enrollSupplierId || enrollMutation.isPending}
              data-testid="button-enroll-submit"
            >
              {enrollMutation.isPending ? "Enrolling..." : "Enroll"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Re-qualify Dialog */}
      <Dialog open={isRequalOpen} onOpenChange={setIsRequalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Re-qualify Supplier</DialogTitle>
            <DialogDescription>{parties?.find(p => p.id === selectedAvl?.supplierId)?.partyName}</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 py-2 pr-2">
              <div className="space-y-2">
                <Label>Qualification Status</Label>
                <Select value={rqStatus} onValueChange={setRqStatus} data-testid="select-rq-status">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {qualStatuses.map(s => <SelectItem key={s} value={s}>{statusConfig[s].label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Quality Score", state: rqQualityScore, setter: setRqQualityScore, testId: "quality-score" },
                  { label: "Delivery Score", state: rqDeliveryScore, setter: setRqDeliveryScore, testId: "delivery-score" },
                  { label: "Commercial Score", state: rqCommercialScore, setter: setRqCommercialScore, testId: "commercial-score" },
                  { label: "Technical Score", state: rqTechnicalScore, setter: setRqTechnicalScore, testId: "technical-score" },
                ].map(({ label, state, setter, testId }) => (
                  <div key={testId} className="space-y-2">
                    <Label>{label} (0–100)</Label>
                    <Input type="number" min="0" max="100" value={state} onChange={e => setter(e.target.value)} placeholder="0–100" data-testid={`input-${testId}`} />
                  </div>
                ))}
              </div>
              {rqQualityScore && rqDeliveryScore && rqCommercialScore && rqTechnicalScore && (
                <div className="text-sm text-muted-foreground">
                  Computed Overall Score: <strong>{Math.round((Number(rqQualityScore) + Number(rqDeliveryScore) + Number(rqCommercialScore) + Number(rqTechnicalScore)) / 4)}</strong>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Audit Rating</Label>
                  <Select value={rqAuditRating} onValueChange={setRqAuditRating} data-testid="select-audit-rating">
                    <SelectTrigger><SelectValue placeholder="Select rating" /></SelectTrigger>
                    <SelectContent>
                      {["EXCELLENT", "GOOD", "SATISFACTORY", "NEEDS_IMPROVEMENT", "CRITICAL"].map(r => (
                        <SelectItem key={r} value={r}>{r.replace("_", " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Re-qualification Due</Label>
                  <Input type="date" value={rqRequalDue} onChange={e => setRqRequalDue(e.target.value)} data-testid="input-requal-due" />
                </div>
                <div className="space-y-2">
                  <Label>Last Audit Date</Label>
                  <Input type="date" value={rqLastAudit} onChange={e => setRqLastAudit(e.target.value)} data-testid="input-last-audit" />
                </div>
                <div className="space-y-2">
                  <Label>Next Audit Due</Label>
                  <Input type="date" value={rqNextAudit} onChange={e => setRqNextAudit(e.target.value)} data-testid="input-next-audit" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea value={rqRemarks} onChange={e => setRqRemarks(e.target.value)} placeholder="Audit findings..." data-testid="textarea-rq-remarks" />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRequalOpen(false)}>Cancel</Button>
            <Button onClick={handleRequalify} disabled={requalMutation.isPending} data-testid="button-requalify-submit">
              {requalMutation.isPending ? "Saving..." : "Save Qualification"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit Log Sheet */}
      <Sheet open={isAuditOpen} onOpenChange={setIsAuditOpen}>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Audit Log</SheetTitle>
            <SheetDescription>{parties?.find(p => p.id === selectedAvl?.supplierId)?.partyName}</SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-10rem)] mt-4">
            <div className="space-y-3">
              {!auditLogs?.length ? (
                <p className="text-sm text-muted-foreground text-center py-8">No audit records found</p>
              ) : auditLogs.map(log => (
                <div key={log.id} className="border rounded-md p-3 space-y-1" data-testid={`audit-log-${log.id}`}>
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">{log.auditType}</Badge>
                    <span className="text-xs text-muted-foreground">{log.auditDate ? format(new Date(log.auditDate), "dd-MMM-yyyy") : "-"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Rating: {log.rating}</span>
                  </div>
                  {log.findings && <p className="text-xs text-muted-foreground">{log.findings}</p>}
                  {log.conductedBy && <p className="text-xs text-muted-foreground">By: {log.conductedBy}</p>}
                </div>
              ))}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  );
}
