import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Ship, Search, RefreshCw, FileText, Clock, CheckCircle2, Anchor, CreditCard, AlertCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { Party } from "@shared/schema";
import { cn } from "@/lib/utils";

const pipelineSteps = [
  { label: "LC Opened", icon: CreditCard, fieldCheck: "lcNumber" },
  { label: "BOL Received", icon: FileText, fieldCheck: "billOfLading" },
  { label: "Vessel Sailed", icon: Ship, fieldCheck: "vesselName" },
  { label: "Port Cleared", icon: Anchor, fieldCheck: "customsClearanceDate" },
  { label: "GRN Created", icon: CheckCircle2, fieldCheck: "grnCreated" },
];

export default function ImportProcurementPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: importPOs, isLoading, refetch } = useQuery<any[]>({
    queryKey: ["/api/scm/import-pipeline"],
  });

  const { data: lcRegister } = useQuery<any[]>({
    queryKey: ["/api/scm/lc-register"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const getSupplierName = (supplierId: string) => {
    return parties?.find(p => p.id === supplierId)?.partyName || "-";
  };

  // Compute KPI stats from real data
  const inTransit = importPOs?.filter(po => po.billOfLading && !po.customsClearanceDate).length || 0;
  const upcoming15 = importPOs?.filter(po => {
    if (!po.etaDate) return false;
    const days = differenceInDays(new Date(po.etaDate), new Date());
    return days >= 0 && days <= 15;
  }).length || 0;
  const lcExpiring30 = lcRegister?.filter(lc => {
    if (!lc.expiryDate) return false;
    const days = differenceInDays(new Date(lc.expiryDate), new Date());
    return days >= 0 && days <= 30;
  }).length || 0;

  const getStepCompletion = (po: any) => {
    return pipelineSteps.filter(step => po[step.fieldCheck]).length;
  };

  const filteredPOs = importPOs?.filter(po => {
    const sn = getSupplierName(po.supplierId);
    return !searchTerm || po.poNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sn.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const sortedByEta = [...(importPOs?.filter(p => p.etaDate) || [])].sort(
    (a, b) => new Date(a.etaDate).getTime() - new Date(b.etaDate).getTime()
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Import Procurement</h1>
          <p className="text-muted-foreground">Track international shipments, LCs, and customs clearance</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
          <RefreshCw className="w-4 h-4 mr-2" />Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-1 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Ship className="h-4 w-4 text-blue-500" />In Transit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-in-transit">{inTransit}</div>
            <p className="text-xs text-muted-foreground">Shipments currently at sea</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-1 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />Upcoming ETAs (15d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600" data-testid="stat-upcoming-etas">{upcoming15}</div>
            <p className="text-xs text-muted-foreground">Arriving within 15 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between gap-1 space-y-0">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-500" />LC Expiring (30d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="stat-lc-expiring">{lcExpiring30}</div>
            <p className="text-xs text-muted-foreground">Letters of credit near expiry</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pipeline">
        <TabsList>
          <TabsTrigger value="pipeline" data-testid="tab-pipeline">Import Pipeline</TabsTrigger>
          <TabsTrigger value="eta" data-testid="tab-eta">ETA Schedule</TabsTrigger>
          <TabsTrigger value="lc" data-testid="tab-lc">LC Register</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="mt-4">
          <Card>
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input className="pl-8" placeholder="Search by PO or supplier..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} data-testid="input-search" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : filteredPOs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Ship className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  <p>No import POs found</p>
                  <p className="text-xs mt-1">Create import POs from Purchase Orders with the import flag enabled.</p>
                </div>
              ) : (
                <div className="space-y-3" data-testid="pipeline-list">
                  {filteredPOs.map(po => {
                    const stepsCompleted = getStepCompletion(po);
                    return (
                      <div key={po.id} className="border rounded-md p-4" data-testid={`pipeline-item-${po.id}`}>
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <div>
                            <div className="font-medium">{po.poNumber}</div>
                            <div className="text-sm text-muted-foreground">{getSupplierName(po.supplierId)}</div>
                            {po.lcNumber && <div className="text-xs text-muted-foreground mt-0.5">LC: {po.lcNumber}</div>}
                          </div>
                          <div className="text-right">
                            <Badge variant="outline">{stepsCompleted}/{pipelineSteps.length} steps</Badge>
                            {po.etaDate && (
                              <div className="text-xs text-muted-foreground mt-1">ETA: {format(new Date(po.etaDate), "dd-MMM-yyyy")}</div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3 flex-wrap">
                          {pipelineSteps.map((step, i) => {
                            const completed = !!po[step.fieldCheck];
                            const Icon = step.icon;
                            return (
                              <div key={step.label} className="flex flex-col items-center gap-1">
                                <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", completed ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                                  <Icon className="h-4 w-4" />
                                </div>
                                <span className="text-[10px] text-center max-w-[60px] leading-tight">{step.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="eta" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              <Table data-testid="table-eta">
                <TableHeader>
                  <TableRow>
                    <TableHead>PO Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Vessel</TableHead>
                    <TableHead>ETA</TableHead>
                    <TableHead>Days Away</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedByEta.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No upcoming ETAs</TableCell></TableRow>
                  ) : sortedByEta.map(po => {
                    const daysAway = differenceInDays(new Date(po.etaDate), new Date());
                    return (
                      <TableRow key={po.id} data-testid={`row-eta-${po.id}`}>
                        <TableCell className="font-mono text-sm">{po.poNumber}</TableCell>
                        <TableCell>{getSupplierName(po.supplierId)}</TableCell>
                        <TableCell>{po.vesselName || "-"}</TableCell>
                        <TableCell>{format(new Date(po.etaDate), "dd-MMM-yyyy")}</TableCell>
                        <TableCell>
                          <span className={cn("font-medium", daysAway < 0 ? "text-red-600" : daysAway <= 7 ? "text-amber-600" : "text-green-600")}>
                            {daysAway < 0 ? `${Math.abs(daysAway)}d overdue` : `${daysAway}d`}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{po.customsClearanceDate ? "Cleared" : "In Transit"}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lc" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              <Table data-testid="table-lc">
                <TableHeader>
                  <TableRow>
                    <TableHead>LC Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Opening Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Days to Expiry</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!lcRegister?.length ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No LC records found</TableCell></TableRow>
                  ) : lcRegister.map((lc: any, idx: number) => {
                    const daysToExpiry = lc.expiryDate ? differenceInDays(new Date(lc.expiryDate), new Date()) : null;
                    return (
                      <TableRow key={lc.id || idx} data-testid={`row-lc-${idx}`}>
                        <TableCell className="font-mono text-sm">{lc.lcNumber || "-"}</TableCell>
                        <TableCell>{lc.supplierId ? getSupplierName(lc.supplierId) : "-"}</TableCell>
                        <TableCell className="font-mono">{lc.currency || "$"}{lc.amount ? parseFloat(lc.amount).toLocaleString() : "-"}</TableCell>
                        <TableCell>{lc.openingDate ? format(new Date(lc.openingDate), "dd-MMM-yyyy") : "-"}</TableCell>
                        <TableCell>{lc.expiryDate ? format(new Date(lc.expiryDate), "dd-MMM-yyyy") : "-"}</TableCell>
                        <TableCell>
                          {daysToExpiry !== null ? (
                            <span className={cn("font-medium", daysToExpiry < 0 ? "text-red-600" : daysToExpiry <= 30 ? "text-amber-600" : "text-green-600")}>
                              {daysToExpiry < 0 ? `${Math.abs(daysToExpiry)}d expired` : `${daysToExpiry}d`}
                            </span>
                          ) : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{lc.status || "ACTIVE"}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
