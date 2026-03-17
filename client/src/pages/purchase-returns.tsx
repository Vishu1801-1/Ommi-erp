import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  RefreshCw,
  FileText,
  Trash2,
  ChevronDown,
  ChevronRight,
  Truck,
  RotateCcw,
  AlertTriangle,
  Receipt,
  Trash,
} from "lucide-react";
import type { PurchaseReturn, PurchaseReturnLine, GoodsReceiptNote, GrnLine, Party, Plant } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

type PurchaseReturnWithLines = PurchaseReturn & { lines?: PurchaseReturnLine[] };

const returnReasonOptions = [
  { value: "CHEMISTRY_FAILURE", label: "Chemistry Failure" },
  { value: "DIMENSIONAL_REJECTION", label: "Dimensional Rejection" },
  { value: "SURFACE_DEFECT", label: "Surface Defect" },
  { value: "QUANTITY_SHORT", label: "Quantity Short" },
  { value: "WRONG_MATERIAL", label: "Wrong Material" },
  { value: "DAMAGED_IN_TRANSIT", label: "Damaged in Transit" },
  { value: "OTHER", label: "Other" },
];

const statusPipeline = ["DRAFT", "DC_PRINTED", "DISPATCHED", "CREDIT_RECEIVED", "CLOSED"];

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "DC_PRINTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>DC Printed</Badge>;
    case "DISPATCHED":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`status-${status}`}>Dispatched</Badge>;
    case "CREDIT_RECEIVED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Credit Received</Badge>;
    case "CLOSED":
      return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" data-testid={`status-${status}`}>Closed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

export default function PurchaseReturnsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<PurchaseReturnWithLines | null>(null);
  
  const [formData, setFormData] = useState({
    returnNumber: "",
    grnId: "",
    supplierId: "",
    plantId: "",
    returnDate: format(new Date(), "yyyy-MM-dd"),
    returnReason: "",
    dispositionType: "RETURN_TO_SUPPLIER",
    vehicleNumber: "",
    transporterName: "",
    lrNumber: "",
    eWayBillNumber: "",
    remarks: "",
  });
  
  const [formLines, setFormLines] = useState<any[]>([]);
  
  const { toast } = useToast();

  const { data: purchaseReturns, isLoading, refetch } = useQuery<PurchaseReturn[]>({
    queryKey: ["/api/scm/purchase-returns"],
  });

  const { data: grns } = useQuery<GoodsReceiptNote[]>({
    queryKey: ["/api/scm/grn"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/purchase-returns", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-returns"] });
      setIsCreateOpen(false);
      toast({ title: "Purchase Return created", description: "The return record has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/scm/purchase-returns/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-returns"] });
      toast({ title: "Status updated" });
    },
  });

  const filteredReturns = purchaseReturns?.filter(r => 
    r.returnNumber.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleGrnChange = async (grnId: string) => {
    const grn = grns?.find(g => g.id === grnId);
    if (!grn) return;

    setFormData(prev => ({
      ...prev,
      grnId,
      supplierId: grn.supplierId,
      plantId: grn.plantId,
    }));

    // Fetch GRN lines to pre-fill return lines
    const res = await fetch(`/api/scm/grn/${grnId}`);
    const grnData = await res.json();
    const rejectedLines = (grnData.lines || []).filter((l: any) => parseFloat(l.rejectedQuantity) > 0);
    
    setFormLines(rejectedLines.map((l: any) => ({
      grnLineId: l.id,
      heatNumber: l.heatNumber,
      materialGradeId: l.materialGradeId,
      returnQty: l.rejectedQuantity,
      uom: l.uom,
      unitPrice: l.unitPrice || "0",
      lineAmount: (parseFloat(l.rejectedQuantity) * parseFloat(l.unitPrice || "0")).toString(),
    })));
  };

  const calculateDebitNote = () => {
    let subtotal = 0;
    formLines.forEach(l => {
      subtotal += parseFloat(l.lineAmount) || 0;
    });
    const gstReversal = subtotal * 0.18; // Assuming 18% standard for reversal calc in UI
    return { subtotal, gstReversal, total: subtotal + gstReversal };
  };

  const totals = calculateDebitNote();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Purchase Returns</h1>
          <p className="text-muted-foreground">Manage material returns and debit notes</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setIsCreateOpen(true)} data-testid="button-create-return">
            <Plus className="w-4 h-4 mr-2" />
            New Return
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Return Records</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search returns..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table data-testid="table-purchase-returns">
            <TableHeader>
              <TableRow>
                <TableHead>Return #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Debit Note Amt</TableHead>
                <TableHead>NCR</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center">Loading...</TableCell></TableRow>
              ) : filteredReturns.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center">No returns found</TableCell></TableRow>
              ) : (
                filteredReturns.map((ret) => (
                  <TableRow key={ret.id} data-testid={`row-return-${ret.id}`}>
                    <TableCell className="font-mono font-medium">{ret.returnNumber}</TableCell>
                    <TableCell>{ret.returnDate ? format(new Date(ret.returnDate), "dd-MMM-yyyy") : "-"}</TableCell>
                    <TableCell>{suppliers.find(s => s.id === ret.supplierId)?.partyName || "-"}</TableCell>
                    <TableCell>{ret.returnReason.replace(/_/g, " ")}</TableCell>
                    <TableCell>{getStatusBadge(ret.status)}</TableCell>
                    <TableCell className="text-right font-mono">
                      {ret.debitNoteAmount ? `₹${parseFloat(ret.debitNoteAmount).toLocaleString()}` : "-"}
                    </TableCell>
                    <TableCell>
                      {ret.ncrId && <Badge variant="destructive">NCR</Badge>}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={async () => {
                          const res = await fetch(`/api/scm/purchase-returns/${ret.id}`);
                          const data = await res.json();
                          setSelectedReturn(data);
                          setIsViewOpen(true);
                        }}
                        data-testid={`button-view-${ret.id}`}
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Raise Purchase Return</DialogTitle>
            <DialogDescription>Create a return record from rejected GRN material</DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Source GRN</Label>
              <Select onValueChange={handleGrnChange} data-testid="select-grn">
                <SelectTrigger>
                  <SelectValue placeholder="Select GRN" />
                </SelectTrigger>
                <SelectContent>
                  {grns?.filter(g => g.status === "QC_COMPLETE" || g.status === "POSTED").map(g => (
                    <SelectItem key={g.id} value={g.id}>{g.grnNumber}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Return Date</Label>
              <Input 
                type="date" 
                value={formData.returnDate} 
                onChange={e => setFormData({...formData, returnDate: e.target.value})}
                data-testid="input-return-date"
              />
            </div>

            <div className="space-y-2">
              <Label>Return Reason</Label>
              <Select onValueChange={v => setFormData({...formData, returnReason: v})} data-testid="select-reason">
                <SelectTrigger>
                  <SelectValue placeholder="Select Reason" />
                </SelectTrigger>
                <SelectContent>
                  {returnReasonOptions.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Disposition Type</Label>
                <Badge variant="outline">{formData.dispositionType.replace(/_/g, " ")}</Badge>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Label htmlFor="disposition-toggle">Scrap Disposal</Label>
                <Switch 
                  id="disposition-toggle"
                  checked={formData.dispositionType === "SCRAP_DISPOSAL"}
                  onCheckedChange={checked => setFormData({...formData, dispositionType: checked ? "SCRAP_DISPOSAL" : "RETURN_TO_SUPPLIER"})}
                  data-testid="switch-disposition"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>E-Way Bill Number</Label>
              <Input 
                placeholder="EWB Number" 
                value={formData.eWayBillNumber} 
                onChange={e => setFormData({...formData, eWayBillNumber: e.target.value})}
                data-testid="input-ewaybill"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Return Lines</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Heat Number</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>UOM</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {formLines.map((line, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{line.heatNumber}</TableCell>
                    <TableCell>{line.returnQty}</TableCell>
                    <TableCell>{line.uom}</TableCell>
                    <TableCell>₹{line.unitPrice}</TableCell>
                    <TableCell className="text-right">₹{parseFloat(line.lineAmount).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              Debit Note Calculation
            </h3>
            <div className="grid grid-cols-2 gap-y-2 text-sm">
              <div className="text-muted-foreground">Material Value:</div>
              <div className="text-right font-mono">₹{totals.subtotal.toLocaleString()}</div>
              <div className="text-muted-foreground">GST Reversal (18%):</div>
              <div className="text-right font-mono">₹{totals.gstReversal.toLocaleString()}</div>
              <div className="border-t pt-2 font-bold">Total Debit Note:</div>
              <div className="border-t pt-2 text-right font-bold font-mono">₹{totals.total.toLocaleString()}</div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => createMutation.mutate({
                ...formData,
                returnNumber: `PRN-${format(new Date(), "yyyyMM")}-${Math.floor(Math.random()*1000).toString().padStart(3, "0")}`,
                debitNoteAmount: totals.total.toString(),
                cgstReversal: (totals.gstReversal / 2).toString(),
                sgstReversal: (totals.gstReversal / 2).toString(),
                lines: formLines,
              })}
              disabled={createMutation.isPending || !formData.grnId || !formData.returnReason}
              data-testid="button-submit-return"
            >
              Raise Return & Debit Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Return Record: {selectedReturn?.returnNumber}</DialogTitle>
          </DialogHeader>
          {selectedReturn && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Supplier</p>
                  <p className="font-medium">{suppliers.find(s => s.id === selectedReturn.supplierId)?.partyName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <div>{getStatusBadge(selectedReturn.status)}</div>
                </div>
                <div>
                  <p className="text-muted-foreground">Disposition</p>
                  <p className="font-medium">{selectedReturn.dispositionType?.replace(/_/g, " ")}</p>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead>Heat Number</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedReturn.lines?.map((line) => (
                      <TableRow key={line.id}>
                        <TableCell>{line.heatNumber}</TableCell>
                        <TableCell>{line.returnQty} {line.uom}</TableCell>
                        <TableCell className="text-right">₹{parseFloat(line.lineAmount || "0").toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <div className="flex gap-2">
                  {selectedReturn.status === "DRAFT" && (
                    <Button 
                      size="sm" 
                      onClick={() => statusMutation.mutate({ id: selectedReturn.id, status: "DC_PRINTED" })}
                      data-testid="button-print-dc"
                    >
                      Print DC
                    </Button>
                  )}
                  {selectedReturn.status === "DC_PRINTED" && (
                    <Button 
                      size="sm" 
                      onClick={() => statusMutation.mutate({ id: selectedReturn.id, status: "DISPATCHED" })}
                      data-testid="button-dispatch"
                    >
                      Mark Dispatched
                    </Button>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Debit Note Amount</p>
                  <p className="text-lg font-bold">₹{parseFloat(selectedReturn.debitNoteAmount || "0").toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
