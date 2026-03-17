import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Search, RefreshCw, FileText, Truck, ArrowRight, Trash2, AlertTriangle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Party, Plant, MaterialGrade } from "@shared/schema";

const processTypes = [
  "HEAT_TREATMENT", "STRESS_RELIEF", "ROUGH_MACHINING", "FINISH_MACHINING",
  "SHOT_BLAST", "PHOSPHATING", "ZINC_PLATING", "ELECTROPLATING", "OTHER"
];

const jwoStatuses = ["DRAFT", "PO_ISSUED", "DISPATCHED", "IN_PROCESS", "RECEIVED", "INVOICED", "CLOSED"];

interface JWOLine {
  materialGradeId: string;
  description: string;
  dispatchedQty: string;
  weightKg: string;
  uom: string;
}

function emptyLine(): JWOLine {
  return { materialGradeId: "", description: "", dispatchedQty: "", weightKg: "", uom: "KG" };
}

const statusColors: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PO_ISSUED: "bg-blue-100 text-blue-800",
  DISPATCHED: "bg-amber-100 text-amber-800",
  IN_PROCESS: "bg-purple-100 text-purple-800",
  RECEIVED: "bg-teal-100 text-teal-800",
  INVOICED: "bg-orange-100 text-orange-800",
  CLOSED: "bg-green-100 text-green-800",
};

export default function JobWorkOrdersPage() {
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedJWO, setSelectedJWO] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const { toast } = useToast();

  // Form state
  const [plantId, setPlantId] = useState("");
  const [subcontractorId, setSubcontractorId] = useState("");
  const [processType, setProcessType] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [estimatedAmount, setEstimatedAmount] = useState("");
  const [challanNumber, setChallanNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [jwoLines, setJwoLines] = useState<JWOLine[]>([emptyLine()]);

  const { data: jobWorkOrders, isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/scm/job-work-orders"],
  });

  const { data: parties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });
  const { data: plants } = useQuery<Plant[]>({ queryKey: ["/api/plants"] });
  const { data: materialGrades } = useQuery<MaterialGrade[]>({ queryKey: ["/api/grades"] });

  const subcontractors = parties?.filter(p => p.isSubcontractor || p.isSupplier) || [];

  const filteredOrders = jobWorkOrders?.filter(jwo => {
    const matchesStatus = activeTab === "ALL" || jwo.status === activeTab;
    const subName = subcontractors.find(s => s.id === jwo.subcontractorId)?.partyName || "";
    const matchesSearch = jwo.jwoNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  }) || [];

  const statusCounts = jwoStatuses.reduce((acc: Record<string, number>, s) => {
    acc[s] = jobWorkOrders?.filter(j => j.status === s).length || 0;
    return acc;
  }, {});

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/job-work-orders", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/job-work-orders"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "JWO Created", description: "Job Work Order created successfully." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/scm/job-work-orders/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/job-work-orders"] });
      toast({ title: "Status Updated" });
    },
  });

  function resetForm() {
    setPlantId(""); setSubcontractorId(""); setProcessType(""); setDeliveryDate("");
    setEstimatedAmount(""); setChallanNumber(""); setRemarks(""); setJwoLines([emptyLine()]);
  }

  function handleSave() {
    if (!plantId || !subcontractorId || !processType) {
      toast({ title: "Validation", description: "Plant, subcontractor, and process type are required.", variant: "destructive" });
      return;
    }
    const validLines = jwoLines.filter(l => l.description || l.materialGradeId);
    createMutation.mutate({
      jwo: {
        plantId,
        subcontractorId,
        processType,
        deliveryDate: deliveryDate || null,
        estimatedAmount: estimatedAmount || null,
        challanNumber: challanNumber || null,
        remarks: remarks || null,
        status: "DRAFT",
      },
      lines: validLines,
    });
  }

  function addLine() {
    setJwoLines(prev => [...prev, emptyLine()]);
  }
  function removeLine(idx: number) {
    setJwoLines(prev => prev.filter((_, i) => i !== idx));
  }
  function updateLine(idx: number, field: keyof JWOLine, value: string) {
    setJwoLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  }

  const nextStatus = (current: string): string | null => {
    const idx = jwoStatuses.indexOf(current);
    return idx >= 0 && idx < jwoStatuses.length - 1 ? jwoStatuses[idx + 1] : null;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Job Work Orders</h1>
          <p className="text-muted-foreground">Manage subcontractor process orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />Refresh
          </Button>
          <Button size="sm" onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-jwo">
            <Plus className="w-4 h-4 mr-2" />New Job Work Order
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {["DISPATCHED", "IN_PROCESS", "RECEIVED", "INVOICED"].map(s => (
          <Card key={s}><CardContent className="pt-4">
            <div className="text-2xl font-bold" data-testid={`stat-${s.toLowerCase()}`}>{statusCounts[s] || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">{s.replace("_", " ")}</p>
          </CardContent></Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="ALL">All</TabsTrigger>
          {jwoStatuses.map(s => (
            <TabsTrigger key={s} value={s}>{s.replace("_", " ")} {statusCounts[s] > 0 && `(${statusCounts[s]})`}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input className="pl-8" placeholder="Search JWOs..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
              </div>
            </CardHeader>
            <CardContent>
              <Table data-testid="table-jwos">
                <TableHeader>
                  <TableRow>
                    <TableHead>JWO #</TableHead>
                    <TableHead>Plant</TableHead>
                    <TableHead>Subcontractor</TableHead>
                    <TableHead>Process</TableHead>
                    <TableHead>Est. Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No orders found</TableCell></TableRow>
                  ) : filteredOrders.map(jwo => (
                    <TableRow key={jwo.id} data-testid={`row-jwo-${jwo.id}`}>
                      <TableCell className="font-mono text-sm font-medium">{jwo.jwoNumber}</TableCell>
                      <TableCell>{plants?.find(p => p.id === jwo.plantId)?.plantName || "-"}</TableCell>
                      <TableCell>{subcontractors.find(s => s.id === jwo.subcontractorId)?.partyName || "-"}</TableCell>
                      <TableCell><Badge variant="outline">{jwo.processType?.replace("_", " ")}</Badge></TableCell>
                      <TableCell className="font-mono">₹{jwo.estimatedAmount ? parseFloat(jwo.estimatedAmount).toLocaleString() : "-"}</TableCell>
                      <TableCell><Badge className={statusColors[jwo.status] || ""}>{jwo.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="outline" onClick={() => { setSelectedJWO(jwo); setIsDetailOpen(true); }} data-testid={`button-view-${jwo.id}`}>
                            View
                          </Button>
                          {nextStatus(jwo.status) && (
                            <Button size="sm" variant="outline" onClick={() => statusMutation.mutate({ id: jwo.id, status: nextStatus(jwo.status)! })} data-testid={`button-advance-${jwo.id}`}>
                              <ArrowRight className="h-3 w-3 mr-1" />{nextStatus(jwo.status)!.replace("_", " ")}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create JWO Sheet */}
      <Sheet open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <SheetContent side="right" className="sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>New Job Work Order</SheetTitle>
            <SheetDescription>Create a subcontract process order. JWO number is auto-generated.</SheetDescription>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
            <div className="space-y-5 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plant <span className="text-destructive">*</span></Label>
                  <Select value={plantId} onValueChange={setPlantId} data-testid="select-plant">
                    <SelectTrigger><SelectValue placeholder="Select plant" /></SelectTrigger>
                    <SelectContent>
                      {plants?.map(p => <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Subcontractor <span className="text-destructive">*</span></Label>
                  <Select value={subcontractorId} onValueChange={setSubcontractorId} data-testid="select-subcontractor">
                    <SelectTrigger><SelectValue placeholder="Select subcontractor" /></SelectTrigger>
                    <SelectContent>
                      {subcontractors.map(s => <SelectItem key={s.id} value={s.id}>{s.partyName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Process Type <span className="text-destructive">*</span></Label>
                  <Select value={processType} onValueChange={setProcessType} data-testid="select-process-type">
                    <SelectTrigger><SelectValue placeholder="Select process" /></SelectTrigger>
                    <SelectContent>
                      {processTypes.map(p => <SelectItem key={p} value={p}>{p.replace(/_/g, " ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Expected Delivery Date</Label>
                  <Input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} data-testid="input-delivery-date" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Estimated Amount (₹)</Label>
                  <Input type="number" value={estimatedAmount} onChange={e => setEstimatedAmount(e.target.value)} placeholder="0.00" data-testid="input-estimated-amount" />
                </div>
                <div className="space-y-2">
                  <Label>Challan Number</Label>
                  <Input value={challanNumber} onChange={e => setChallanNumber(e.target.value)} placeholder="DC-2025-001" data-testid="input-challan" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Material Lines</Label>
                  <Button size="sm" variant="outline" onClick={addLine} data-testid="button-add-line">
                    <Plus className="h-3 w-3 mr-1" />Add Line
                  </Button>
                </div>
                <div className="border rounded-md overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Material Grade</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Dispatched Qty</TableHead>
                        <TableHead>Weight kg</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead className="w-8"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {jwoLines.map((line, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <Select value={line.materialGradeId} onValueChange={v => updateLine(idx, "materialGradeId", v)}>
                              <SelectTrigger className="h-8 text-xs w-28"><SelectValue placeholder="Grade" /></SelectTrigger>
                              <SelectContent>
                                {materialGrades?.map(g => <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell><Input className="h-8 text-xs w-28" value={line.description} onChange={e => updateLine(idx, "description", e.target.value)} placeholder="Part description" /></TableCell>
                          <TableCell><Input className="h-8 text-xs w-20" type="number" value={line.dispatchedQty} onChange={e => updateLine(idx, "dispatchedQty", e.target.value)} /></TableCell>
                          <TableCell><Input className="h-8 text-xs w-20" type="number" value={line.weightKg} onChange={e => updateLine(idx, "weightKg", e.target.value)} /></TableCell>
                          <TableCell>
                            <Select value={line.uom} onValueChange={v => updateLine(idx, "uom", v)}>
                              <SelectTrigger className="h-8 text-xs w-16"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {["KG", "MT", "PCS", "NOS"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            {jwoLines.length > 1 && (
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

              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Special instructions..." data-testid="textarea-remarks" />
              </div>
            </div>
          </ScrollArea>
          <SheetFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={createMutation.isPending} data-testid="button-save-jwo">
              {createMutation.isPending ? "Creating..." : "Create Order"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Detail Sheet */}
      {selectedJWO && (
        <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <SheetContent side="right" className="sm:max-w-xl">
            <SheetHeader>
              <SheetTitle>{selectedJWO.jwoNumber}</SheetTitle>
              <SheetDescription>
                <Badge className={statusColors[selectedJWO.status] || ""}>{selectedJWO.status}</Badge>
              </SheetDescription>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-10rem)]">
              <div className="space-y-4 py-4">
                {/* Status Pipeline */}
                <div className="flex flex-wrap gap-1">
                  {jwoStatuses.map((s, i) => (
                    <div key={s} className="flex items-center gap-1">
                      <div className={cn("px-2 py-0.5 rounded text-[10px] font-medium", jwoStatuses.indexOf(selectedJWO.status) >= i ? statusColors[s] : "bg-muted text-muted-foreground")}>
                        {s.replace("_", " ")}
                      </div>
                      {i < jwoStatuses.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Plant:</span> <span>{plants?.find(p => p.id === selectedJWO.plantId)?.plantName || "-"}</span></div>
                  <div><span className="text-muted-foreground">Process:</span> <span>{selectedJWO.processType?.replace("_", " ")}</span></div>
                  <div><span className="text-muted-foreground">Subcontractor:</span> <span>{subcontractors.find(s => s.id === selectedJWO.subcontractorId)?.partyName || "-"}</span></div>
                  <div><span className="text-muted-foreground">Est. Amount:</span> <span className="font-mono">₹{selectedJWO.estimatedAmount ? parseFloat(selectedJWO.estimatedAmount).toLocaleString() : "-"}</span></div>
                  {selectedJWO.challanNumber && <div><span className="text-muted-foreground">Challan:</span> <span>{selectedJWO.challanNumber}</span></div>}
                  {selectedJWO.deliveryDate && <div><span className="text-muted-foreground">Delivery:</span> <span>{format(new Date(selectedJWO.deliveryDate), "dd-MMM-yyyy")}</span></div>}
                </div>

                {/* Receipt info */}
                {selectedJWO.status === "RECEIVED" && selectedJWO.receivedWeight && selectedJWO.dispatchedWeight && (
                  <Card>
                    <CardContent className="pt-4">
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between"><span>Dispatched Weight:</span><span className="font-mono">{selectedJWO.dispatchedWeight} kg</span></div>
                        <div className="flex justify-between"><span>Received Weight:</span><span className="font-mono">{selectedJWO.receivedWeight} kg</span></div>
                        <div className="flex justify-between">
                          <span>Weight Loss:</span>
                          <span className={cn("font-mono", parseFloat(selectedJWO.dispatchedWeight) - parseFloat(selectedJWO.receivedWeight) > parseFloat(selectedJWO.dispatchedWeight) * 0.05 ? "text-amber-600" : "")}>
                            {((parseFloat(selectedJWO.dispatchedWeight) - parseFloat(selectedJWO.receivedWeight)) / parseFloat(selectedJWO.dispatchedWeight) * 100).toFixed(1)}%
                          </span>
                        </div>
                        {parseFloat(selectedJWO.dispatchedWeight) - parseFloat(selectedJWO.receivedWeight) > parseFloat(selectedJWO.dispatchedWeight) * 0.05 && (
                          <div className="flex items-center gap-1 text-amber-600 text-xs mt-1">
                            <AlertTriangle className="h-3 w-3" />Weight loss exceeds 5%
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {nextStatus(selectedJWO.status) && (
                  <Button
                    className="w-full"
                    onClick={() => {
                      statusMutation.mutate({ id: selectedJWO.id, status: nextStatus(selectedJWO.status)! });
                      setSelectedJWO((prev: any) => ({ ...prev, status: nextStatus(prev.status)! }));
                    }}
                    disabled={statusMutation.isPending}
                    data-testid="button-advance-status"
                  >
                    <ArrowRight className="h-4 w-4 mr-2" />Advance to {nextStatus(selectedJWO.status)!.replace("_", " ")}
                  </Button>
                )}
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
