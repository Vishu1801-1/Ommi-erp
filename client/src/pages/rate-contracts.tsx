import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Search, RefreshCw, AlertTriangle, Pencil, Trash2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays, isAfter } from "date-fns";
import { cn } from "@/lib/utils";
import type { RateContract, Party, MaterialGrade } from "@shared/schema";

interface ContractLine {
  materialGradeId: string;
  uom: string;
  unitPrice: string;
  gstRate: string;
  minQty: string;
  maxQty: string;
}

function emptyContractLine(): ContractLine {
  return { materialGradeId: "", uom: "KG", unitPrice: "", gstRate: "18", minQty: "", maxQty: "" };
}

export default function RateContractsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<any | null>(null);
  const { toast } = useToast();

  // Form state
  const [supplierId, setSupplierId] = useState("");
  const [plantId, setPlantId] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");
  const [paymentTermsDays, setPaymentTermsDays] = useState("30");
  const [notes, setNotes] = useState("");
  const [contractLines, setContractLines] = useState<ContractLine[]>([emptyContractLine()]);

  const { data: contracts, isLoading, refetch } = useQuery<RateContract[]>({
    queryKey: ["/api/scm/rate-contracts"],
  });

  const { data: parties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });
  const { data: materialGrades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });
  const { data: plants } = useQuery<any[]>({ queryKey: ["/api/plants"] });

  const suppliers = parties?.filter(p => p.isSupplier && p.isActive) || [];

  const filteredContracts = contracts?.filter(c => {
    const sn = suppliers.find(s => s.id === c.supplierId)?.partyName || "";
    return c.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sn.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const expiringSoon = contracts?.filter(c => {
    if (c.status !== "ACTIVE") return false;
    const days = differenceInDays(new Date(c.validTo), new Date());
    return days >= 0 && days <= 30;
  }) || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/rate-contracts", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/rate-contracts"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Rate Contract Created", description: "Contract and rates have been saved." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  function resetForm() {
    setSupplierId(""); setPlantId(""); setCurrency("INR"); setValidFrom(""); setValidTo("");
    setPaymentTermsDays("30"); setNotes(""); setContractLines([emptyContractLine()]);
  }

  function handleSave() {
    if (!supplierId || !validFrom || !validTo) {
      toast({ title: "Validation", description: "Supplier, valid from, and valid to dates are required.", variant: "destructive" });
      return;
    }
    const autoNumber = `RC-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    // Note: backend reads `const { contract, lines }` — use "contract" key
    createMutation.mutate({
      contract: {
        contractNumber: autoNumber,
        supplierId,
        plantId: plantId || null,
        currency,
        validFrom,
        validTo,
        paymentTermsDays: parseInt(paymentTermsDays) || 30,
        notes: notes || null,
        status: "ACTIVE",
      },
      lines: contractLines.filter(l => l.materialGradeId && l.unitPrice),
    });
  }

  function addLine() { setContractLines(prev => [...prev, emptyContractLine()]); }
  function removeLine(idx: number) { setContractLines(prev => prev.filter((_, i) => i !== idx)); }
  function updateLine(idx: number, field: keyof ContractLine, value: string) {
    setContractLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  }

  const getStatusBadge = (contract: RateContract) => {
    if (contract.status === "CANCELLED") return <Badge variant="secondary">CANCELLED</Badge>;
    if (isAfter(new Date(), new Date(contract.validTo))) return <Badge variant="destructive">EXPIRED</Badge>;
    const days = differenceInDays(new Date(contract.validTo), new Date());
    if (days <= 30) return <Badge className="bg-amber-100 text-amber-800">EXPIRING SOON</Badge>;
    return <Badge className="bg-green-100 text-green-800">ACTIVE</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Rate Contracts</h1>
          <p className="text-muted-foreground">Manage long-term supplier price agreements</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />Refresh
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-contract">
            <Plus className="w-4 h-4 mr-2" />New Rate Contract
          </Button>
        </div>
      </div>

      {expiringSoon.length > 0 && (
        <Alert className="bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-900/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Expiring Contracts</AlertTitle>
          <AlertDescription>
            {expiringSoon.length} rate contract(s) expiring within 30 days — review and renew.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-green-600">{contracts?.filter(c => c.status === "ACTIVE" && !isAfter(new Date(), new Date(c.validTo))).length || 0}</div><p className="text-xs text-muted-foreground mt-1">Active Contracts</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold text-amber-600">{expiringSoon.length}</div><p className="text-xs text-muted-foreground mt-1">Expiring in 30 days</p></CardContent></Card>
        <Card><CardContent className="pt-4"><div className="text-2xl font-bold">{contracts?.length || 0}</div><p className="text-xs text-muted-foreground mt-1">Total Contracts</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search contracts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-contracts">
            <TableHeader>
              <TableRow>
                <TableHead>Contract #</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Valid From</TableHead>
                <TableHead>Valid To</TableHead>
                <TableHead>Payment Terms</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8">Loading...</TableCell></TableRow>
              ) : filteredContracts.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No rate contracts found</TableCell></TableRow>
              ) : filteredContracts.map(c => (
                <TableRow key={c.id} data-testid={`row-contract-${c.id}`}>
                  <TableCell className="font-mono font-medium text-sm">{c.contractNumber}</TableCell>
                  <TableCell>{suppliers.find(s => s.id === c.supplierId)?.partyName || "-"}</TableCell>
                  <TableCell>{c.currency || "INR"}</TableCell>
                  <TableCell>{c.validFrom ? format(new Date(c.validFrom), "dd-MMM-yyyy") : "-"}</TableCell>
                  <TableCell>{c.validTo ? format(new Date(c.validTo), "dd-MMM-yyyy") : "-"}</TableCell>
                  <TableCell>{c.paymentTermsDays ? `${c.paymentTermsDays} days` : "-"}</TableCell>
                  <TableCell>{getStatusBadge(c)}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => { setSelectedContract(c); setIsDetailOpen(true); }} data-testid={`button-view-${c.id}`}>
                      View Rates
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Contract Sheet */}
      <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>New Rate Contract</SheetTitle>
            <SheetDescription>Define agreed rates with a supplier for a specified period.</SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
            <div className="space-y-5 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Supplier <span className="text-destructive">*</span></Label>
                  <Select value={supplierId} onValueChange={setSupplierId} data-testid="select-supplier">
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.partyName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Plant</Label>
                  <Select value={plantId || "_none"} onValueChange={v => setPlantId(v === "_none" ? "" : v)} data-testid="select-plant">
                    <SelectTrigger><SelectValue placeholder="All Plants" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">All Plants</SelectItem>
                      {plants?.map(p => <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Valid From <span className="text-destructive">*</span></Label>
                  <Input type="date" value={validFrom} onChange={e => setValidFrom(e.target.value)} data-testid="input-valid-from" />
                </div>
                <div className="space-y-2">
                  <Label>Valid To <span className="text-destructive">*</span></Label>
                  <Input type="date" value={validTo} onChange={e => setValidTo(e.target.value)} data-testid="input-valid-to" />
                </div>
                <div className="space-y-2">
                  <Label>Payment Terms (days)</Label>
                  <Input type="number" value={paymentTermsDays} onChange={e => setPaymentTermsDays(e.target.value)} data-testid="input-payment-terms" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={currency} onValueChange={setCurrency} data-testid="select-currency">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["INR", "USD", "EUR", "GBP"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional terms..." data-testid="input-notes" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Rate Lines</Label>
                  <Button size="sm" variant="outline" onClick={addLine} data-testid="button-add-rate-line">
                    <Plus className="h-3 w-3 mr-1" />Add Rate
                  </Button>
                </div>
                <div className="border rounded-md overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Material Grade</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Unit Price (₹)</TableHead>
                        <TableHead>GST %</TableHead>
                        <TableHead>Min Qty</TableHead>
                        <TableHead>Max Qty</TableHead>
                        <TableHead className="w-8"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contractLines.map((line, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <Select value={line.materialGradeId} onValueChange={v => updateLine(idx, "materialGradeId", v)}>
                              <SelectTrigger className="h-8 text-xs w-28"><SelectValue placeholder="Grade" /></SelectTrigger>
                              <SelectContent>
                                {materialGrades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select value={line.uom} onValueChange={v => updateLine(idx, "uom", v)}>
                              <SelectTrigger className="h-8 text-xs w-16"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {["KG", "MT", "PCS"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input className="h-8 text-xs w-24" type="number" value={line.unitPrice} onChange={e => updateLine(idx, "unitPrice", e.target.value)} placeholder="0.00" data-testid={`input-unit-price-${idx}`} /></TableCell>
                          <TableCell>
                            <Select value={line.gstRate} onValueChange={v => updateLine(idx, "gstRate", v)}>
                              <SelectTrigger className="h-8 text-xs w-16"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {["0", "5", "12", "18", "28"].map(r => <SelectItem key={r} value={r}>{r}%</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input className="h-8 text-xs w-16" type="number" value={line.minQty} onChange={e => updateLine(idx, "minQty", e.target.value)} placeholder="Min" /></TableCell>
                          <TableCell><Input className="h-8 text-xs w-16" type="number" value={line.maxQty} onChange={e => updateLine(idx, "maxQty", e.target.value)} placeholder="Max" /></TableCell>
                          <TableCell>
                            {contractLines.length > 1 && (
                              <Button size="icon" variant="ghost" onClick={() => removeLine(idx)} data-testid={`button-remove-line-${idx}`}>
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </ScrollArea>
          <SheetFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={createMutation.isPending} data-testid="button-save-contract">
              {createMutation.isPending ? "Saving..." : "Save Contract"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Contract Detail Sheet */}
      {selectedContract && (
        <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent side="right" className="sm:max-w-xl">
            <SheetHeader>
              <SheetTitle>{selectedContract.contractNumber}</SheetTitle>
              <SheetDescription>{suppliers.find(s => s.id === selectedContract.supplierId)?.partyName}</SheetDescription>
            </SheetHeader>
            <ContractDetail contractId={selectedContract.id} materialGrades={materialGrades || []} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}

function ContractDetail({ contractId, materialGrades }: { contractId: string; materialGrades: MaterialGrade[] }) {
  const { data } = useQuery<any>({
    queryKey: [`/api/scm/rate-contracts/${contractId}`],
  });

  if (!data) return <div className="p-4 text-muted-foreground">Loading...</div>;

  return (
    <ScrollArea className="h-[calc(100vh-10rem)] mt-4">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-muted-foreground">Valid From:</span> {data.validFrom ? format(new Date(data.validFrom), "dd-MMM-yyyy") : "-"}</div>
          <div><span className="text-muted-foreground">Valid To:</span> {data.validTo ? format(new Date(data.validTo), "dd-MMM-yyyy") : "-"}</div>
          <div><span className="text-muted-foreground">Payment Terms:</span> {data.paymentTermsDays} days</div>
          <div><span className="text-muted-foreground">Currency:</span> {data.currency || "INR"}</div>
        </div>
        {data.notes && <p className="text-sm text-muted-foreground">{data.notes}</p>}

        <div>
          <h4 className="text-sm font-semibold mb-2">Rate Schedule</h4>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material Grade</TableHead>
                <TableHead>UOM</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">GST %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.lines?.map((line: any) => (
                <TableRow key={line.id} data-testid={`rate-line-${line.id}`}>
                  <TableCell>{materialGrades.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}</TableCell>
                  <TableCell>{line.uom}</TableCell>
                  <TableCell className="text-right font-mono">₹{parseFloat(line.unitPrice).toLocaleString()}</TableCell>
                  <TableCell className="text-right">{line.gstRate}%</TableCell>
                </TableRow>
              ))}
              {!data.lines?.length && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No rate lines</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </ScrollArea>
  );
}
