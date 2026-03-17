import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Clock, ShieldCheck, AlertTriangle, Receipt, Search, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Party, TdsChallan } from "@shared/schema";
import { differenceInDays, format } from "date-fns";
import { cn } from "@/lib/utils";

export default function ScmCompliancePage() {
  const { toast } = useToast();

  // MSME Tracker — correct endpoint
  const { data: msmeTracker } = useQuery<any[]>({
    queryKey: ["/api/scm/compliance/msme-tracker"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  // TDS Challans — correct endpoint
  const { data: challans } = useQuery<TdsChallan[]>({
    queryKey: ["/api/scm/compliance/tds-challans"],
  });

  // TDS Summary — new query
  const { data: tdsSummary } = useQuery<Record<string, number>>({
    queryKey: ["/api/scm/compliance/tds-summary"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];

  // Add Challan form state
  const [isAddChallanOpen, setIsAddChallanOpen] = useState(false);
  const [challanSupplierId, setChallanSupplierId] = useState("");
  const [challanSection, setChallanSection] = useState("194C");
  const [challanAmount, setChallanAmount] = useState("");
  const [challanDate, setChallanDate] = useState("");
  const [challanRef, setChallanRef] = useState("");
  const [challanQuarter, setChallanQuarter] = useState("Q1");

  const addChallanMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/scm/compliance/tds-challans", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/compliance/tds-challans"] });
      setIsAddChallanOpen(false);
      setChallanSupplierId(""); setChallanSection("194C"); setChallanAmount(""); setChallanDate(""); setChallanRef(""); setChallanQuarter("Q1");
      toast({ title: "TDS Challan Added", description: "Challan has been recorded successfully." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const getMsmeStatus = (item: any) => {
    const days = item.breachDays || 0;
    if (days > 15) return { label: "BREACHED", color: "bg-destructive text-destructive-foreground" };
    if (days > 0) return { label: "AT RISK", color: "bg-orange-500 text-white" };
    if (item.daysOpen > 30) return { label: "DUE SOON", color: "bg-yellow-500 text-white" };
    return { label: "ON TIME", color: "bg-green-100 text-green-800" };
  };

  const tds194Q = tdsSummary?.["194Q"] || 0;
  const tds194QThreshold = 5000000;
  const tds194QPercent = Math.min((tds194Q / tds194QThreshold) * 100, 100);

  const breachedCount = msmeTracker?.filter(m => m.breachDays > 0).length || 0;
  const totalInterest = msmeTracker?.reduce((sum, m) => sum + parseFloat(m.interestLiability || 0), 0) || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">SCM Compliance</h1>
          <p className="text-muted-foreground">MSME payment compliance, TDS tracking, and regulatory reporting</p>
        </div>
      </div>

      <Tabs defaultValue="msme">
        <TabsList>
          <TabsTrigger value="msme" data-testid="tab-msme">MSME Tracker</TabsTrigger>
          <TabsTrigger value="tds" data-testid="tab-tds">TDS / 194C / 194Q</TabsTrigger>
        </TabsList>

        {/* ===== MSME TAB ===== */}
        <TabsContent value="msme" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-red-600" data-testid="stat-breached">{breachedCount}</div>
                <p className="text-xs text-muted-foreground mt-1">Payment Breaches (45d rule)</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-2xl font-bold" data-testid="stat-msme-count">{msmeTracker?.length || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Open MSME Payables</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-amber-600" data-testid="stat-interest">
                  ₹{totalInterest.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Total Interest Liability</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">MSME Outstanding Payables</CardTitle>
              <CardDescription>45-day rule applies to all MSME vendors. Interest accrues at 1.5× bank rate.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table data-testid="table-msme">
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Days Open</TableHead>
                    <TableHead>Breach Days</TableHead>
                    <TableHead>Interest Liability</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!msmeTracker?.length ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No MSME payables found</TableCell></TableRow>
                  ) : msmeTracker.map((item: any) => {
                    const ms = getMsmeStatus(item);
                    const supName = suppliers.find(s => s.id === item.supplierId)?.partyName || "-";
                    return (
                      <TableRow key={item.id} data-testid={`row-msme-${item.id}`}>
                        <TableCell>{supName}</TableCell>
                        <TableCell className="font-mono text-sm">{item.invoiceNumber}</TableCell>
                        <TableCell>{item.invoiceDate ? format(new Date(item.invoiceDate), "dd-MMM-yyyy") : "-"}</TableCell>
                        <TableCell className="font-mono">₹{parseFloat(item.invoiceAmount || 0).toLocaleString()}</TableCell>
                        <TableCell>{item.daysOpen || 0}</TableCell>
                        <TableCell>
                          {item.breachDays > 0 ? (
                            <span className="text-destructive font-medium">{item.breachDays}</span>
                          ) : <span className="text-green-600">0</span>}
                        </TableCell>
                        <TableCell className={cn("font-mono", item.breachDays > 0 ? "text-destructive" : "text-muted-foreground")}>
                          ₹{parseFloat(item.interestLiability || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell><Badge className={ms.color}>{ms.label}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== TDS TAB ===== */}
        <TabsContent value="tds" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-base">194C — Contractors</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="text-2xl font-bold font-mono" data-testid="stat-194c">
                  ₹{(tdsSummary?.["194C"] || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </div>
                <p className="text-xs text-muted-foreground">Total TDS deducted @ 2%</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">194Q — Purchase Threshold</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-2xl font-bold font-mono" data-testid="stat-194q">
                    ₹{tds194Q.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-xs text-muted-foreground">of ₹50L threshold</span>
                </div>
                <Progress value={tds194QPercent} className="h-2" data-testid="progress-194q" />
                <p className="text-xs text-muted-foreground">
                  {tds194QPercent.toFixed(1)}% of ₹50 Lakh threshold used {tds194QPercent > 80 && <span className="text-amber-600 font-medium">— Approaching threshold</span>}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <CardTitle className="text-base">TDS Challans</CardTitle>
                <Dialog open={isAddChallanOpen} onOpenChange={setIsAddChallanOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" data-testid="button-add-challan">
                      <Plus className="h-4 w-4 mr-2" />Add Challan
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>Add TDS Challan</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-2">
                      <div className="space-y-2">
                        <Label>Supplier</Label>
                        <Select value={challanSupplierId} onValueChange={setChallanSupplierId} data-testid="select-challan-supplier">
                          <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                          <SelectContent>
                            {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.partyName}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>TDS Section</Label>
                          <Select value={challanSection} onValueChange={setChallanSection} data-testid="select-challan-section">
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="194C">194C</SelectItem>
                              <SelectItem value="194Q">194Q</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Quarter</Label>
                          <Select value={challanQuarter} onValueChange={setChallanQuarter} data-testid="select-challan-quarter">
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {["Q1", "Q2", "Q3", "Q4"].map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Amount (₹)</Label>
                          <Input type="number" value={challanAmount} onChange={e => setChallanAmount(e.target.value)} placeholder="0.00" data-testid="input-challan-amount" />
                        </div>
                        <div className="space-y-2">
                          <Label>Deposit Date</Label>
                          <Input type="date" value={challanDate} onChange={e => setChallanDate(e.target.value)} data-testid="input-challan-date" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Challan Reference</Label>
                        <Input value={challanRef} onChange={e => setChallanRef(e.target.value)} placeholder="ITNS-281-XXXX" data-testid="input-challan-ref" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddChallanOpen(false)}>Cancel</Button>
                      <Button
                        onClick={() => addChallanMutation.mutate({
                          supplierId: challanSupplierId || null,
                          tdsSection: challanSection,
                          amount: challanAmount,
                          depositDate: challanDate,
                          challanNumber: challanRef,
                          quarter: challanQuarter,
                          financialYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
                        })}
                        disabled={!challanAmount || !challanDate || addChallanMutation.isPending}
                        data-testid="button-submit-challan"
                      >
                        {addChallanMutation.isPending ? "Saving..." : "Save Challan"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table data-testid="table-challans">
                <TableHeader>
                  <TableRow>
                    <TableHead>Challan #</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Quarter</TableHead>
                    <TableHead>Deposit Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!challans?.length ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No challans recorded</TableCell></TableRow>
                  ) : challans.map(c => (
                    <TableRow key={c.id} data-testid={`row-challan-${c.id}`}>
                      <TableCell className="font-mono text-sm">{c.challanNumber || "-"}</TableCell>
                      <TableCell>{suppliers.find(s => s.id === c.supplierId)?.partyName || "-"}</TableCell>
                      <TableCell><Badge variant="outline">{c.tdsSection}</Badge></TableCell>
                      <TableCell>{c.quarter || "-"}</TableCell>
                      <TableCell>{c.depositDate ? format(new Date(c.depositDate), "dd-MMM-yyyy") : "-"}</TableCell>
                      <TableCell className="text-right font-mono">₹{parseFloat(c.amount || "0").toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
