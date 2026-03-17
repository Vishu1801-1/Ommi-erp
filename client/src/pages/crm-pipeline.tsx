import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Phone, ExternalLink, Trophy, XCircle, ShoppingCart } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Enquiry } from "@shared/schema";
import { differenceInDays } from "date-fns";
import { CrmActivityLog } from "@/components/crm-activity-log";

const COLUMNS = [
  { id: "NEW", label: "New Enquiry", statuses: ["NEW"], bgClass: "bg-blue-50/60 dark:bg-blue-950/20", headerClass: "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200" },
  { id: "UNDER_REVIEW", label: "Under Review", statuses: ["UNDER_REVIEW", "TECHNICAL_REVIEW"], bgClass: "bg-indigo-50/60 dark:bg-indigo-950/20", headerClass: "bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-200" },
  { id: "QUOTED", label: "Quoted", statuses: ["QUOTED"], bgClass: "bg-violet-50/60 dark:bg-violet-950/20", headerClass: "bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-200" },
  { id: "NEGOTIATION", label: "Negotiation", statuses: ["NEGOTIATION"], bgClass: "bg-amber-50/60 dark:bg-amber-950/20", headerClass: "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200" },
  { id: "WON", label: "Won", statuses: ["WON"], bgClass: "bg-green-50/60 dark:bg-green-950/20", headerClass: "bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200" },
  { id: "LOST", label: "Lost / Regret", statuses: ["LOST", "REGRET"], bgClass: "bg-red-50/60 dark:bg-red-950/20", headerClass: "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-200" },
];

const WIN_PROB: Record<string, number> = {
  NEW: 10, UNDER_REVIEW: 20, QUOTED: 40, NEGOTIATION: 65, WON: 100, LOST: 0,
};

const WON_REASONS = ["COMPETITIVE_PRICE", "QUALITY_REPUTATION", "DELIVERY_TIME", "RELATIONSHIP", "TECHNICAL_CAPABILITY", "NEW_PRODUCT_DEVELOPMENT", "BEST_VALUE"];
const LOST_REASONS = ["PRICE_TOO_HIGH", "DELIVERY_TOO_LONG", "QUALITY_CONCERNS", "COMPETITION", "BUDGET_CUT", "SCOPE_CHANGE", "RELATIONSHIP", "NO_ORDER_PLACED", "TECHNICAL_GAP"];

function formatCr(val: number) {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  if (val > 0) return `₹${val.toLocaleString("en-IN")}`;
  return "—";
}

export default function CrmPipelinePage() {
  const { toast } = useToast();
  const [filterAssigned, setFilterAssigned] = useState("ALL");
  const [filterCustomer, setFilterCustomer] = useState("ALL");
  const [filterStage, setFilterStage] = useState("ALL");
  const [activeOnly, setActiveOnly] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [winLossModal, setWinLossModal] = useState<{ enquiryId: string; targetStatus: string } | null>(null);
  const [winLossForm, setWinLossForm] = useState({ outcome: "WON", primaryReason: "", competitorName: "", competitorPrice: "", ourFinalPrice: "", lessonsLearned: "" });
  const [logCallEnquiryId, setLogCallEnquiryId] = useState<string | null>(null);

  // Read ?stage= URL param on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stage = params.get("stage");
    if (stage && COLUMNS.find(c => c.id === stage)) {
      setFilterStage(stage);
    }
  }, []);

  const { data: enquiries = [] } = useQuery<Enquiry[]>({ queryKey: ["/api/enquiries"] });
  const { data: parties = [] } = useQuery<any[]>({ queryKey: ["/api/parties"] });
  const { data: users = [] } = useQuery<any[]>({ queryKey: ["/api/users"] });
  const { data: salesOrders = [] } = useQuery<any[]>({ queryKey: ["/api/sales-orders"] });
  const { data: leads = [] } = useQuery<any[]>({ queryKey: ["/api/leads"] });

  const userMap: Record<string, string> = {};
  (users as any[]).forEach((u: any) => { userMap[u.id] = u.username || u.displayName || u.id; });

  const salesOrderByEnquiry: Record<string, any> = {};
  (salesOrders as any[]).forEach((so: any) => {
    if (so.enquiryId) salesOrderByEnquiry[so.enquiryId] = so;
  });

  const convertedEnquiryIds = new Set((leads as any[]).map((l: any) => l.convertedToEnquiryId).filter(Boolean));

  const [convertingEnquiryId, setConvertingEnquiryId] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/enquiries/${id}`, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] }),
  });

  const convertToSoMutation = useMutation({
    mutationFn: (enquiryId: string) =>
      apiRequest("POST", `/api/crm/enquiries/${enquiryId}/convert-to-so`, {}),
    onSuccess: (data: any) => {
      toast({ title: `SO ${data.salesOrderNumber} created.`, description: "Sales Order booked successfully." });
      const checks: Array<{ productName: string; shortfallKg: number; prNumber: string | null }> = data.stockCheck || [];
      const shortfalls = checks.filter((c) => c.shortfallKg > 0);
      if (shortfalls.length === 0 && checks.length > 0) {
        toast({ title: "All materials in stock.", description: "No purchase requisitions needed." });
      }
      for (const item of shortfalls) {
        toast({
          title: `RM shortage: ${item.productName}`,
          description: `${item.shortfallKg.toFixed(1)}kg short. ${item.prNumber} raised for procurement.`,
          variant: "default",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales-orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/material-allocations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-requisitions"] });
      setConvertingEnquiryId(null);
    },
    onError: (err: any) => {
      toast({ title: "Failed to book order", description: err.message, variant: "destructive" });
      setConvertingEnquiryId(null);
    },
  });

  const winLossMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/win-loss-analysis", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/win-loss-analysis"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crm/analytics"] });
    },
  });

  function getCustomerName(customerId: string | null | undefined) {
    if (!customerId) return "Unknown";
    return (parties as any[]).find((p: any) => p.id === customerId)?.partyName || "Unknown";
  }

  const filteredEnquiries = enquiries.filter(e => {
    if (filterAssigned !== "ALL" && e.assignedTo !== filterAssigned) return false;
    if (filterCustomer !== "ALL" && e.customerId !== filterCustomer) return false;
    if (filterStage !== "ALL") {
      const col = COLUMNS.find(c => c.id === filterStage);
      if (col && !col.statuses.includes(e.status || "")) return false;
    }
    return true;
  });

  const displayColumns = activeOnly
    ? COLUMNS.filter(c => !["WON", "LOST"].includes(c.id))
    : COLUMNS;

  function getColEnquiries(col: typeof COLUMNS[0]) {
    return filteredEnquiries.filter(e => col.statuses.includes(e.status || ""));
  }

  function handleDragStart(e: React.DragEvent, enquiryId: string) {
    setDragId(enquiryId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDrop(e: React.DragEvent, colId: string) {
    e.preventDefault();
    if (!dragId) return;
    const enquiry = enquiries.find(en => en.id === dragId);
    if (!enquiry) return;
    if (colId === "WON" || colId === "LOST") {
      const enq = enquiries.find(en => en.id === dragId);
      setWinLossForm({ outcome: colId, primaryReason: "", competitorName: "", competitorPrice: "", ourFinalPrice: String(parseFloat(enq?.estimatedValue || "0")), lessonsLearned: "" });
      setWinLossModal({ enquiryId: dragId, targetStatus: colId });
    } else {
      updateMutation.mutate({ id: dragId, data: { status: colId } });
      toast({ title: `Moved to ${COLUMNS.find(c => c.id === colId)?.label}` });
    }
    setDragId(null);
  }

  async function handleConfirmClose() {
    if (!winLossModal) return;
    const enquiry = enquiries.find(e => e.id === winLossModal.enquiryId);
    await winLossMutation.mutateAsync({
      enquiryId: winLossModal.enquiryId,
      customerId: enquiry?.customerId || null,
      outcome: winLossForm.outcome,
      primaryReason: winLossForm.primaryReason,
      competitorName: winLossForm.competitorName || null,
      competitorPrice: winLossForm.competitorPrice || null,
      ourFinalPrice: winLossForm.ourFinalPrice || null,
      lessonsLearned: winLossForm.lessonsLearned || null,
    });
    updateMutation.mutate({ id: winLossModal.enquiryId, data: { status: winLossModal.targetStatus } });
    setWinLossModal(null);
    toast({ title: `Enquiry ${winLossForm.outcome === "WON" ? "WON!" : "closed as lost"}` });
  }

  const activeEnqs = filteredEnquiries.filter(e => ["NEW", "UNDER_REVIEW", "QUOTED", "NEGOTIATION"].includes(e.status || ""));
  const totalActive = activeEnqs.reduce((s, e) => s + parseFloat(e.estimatedValue || "0"), 0);
  const totalWeighted = activeEnqs.reduce((s, e) => {
    const colId = COLUMNS.find(c => c.statuses.includes(e.status || ""))?.id || e.status || "";
    return s + parseFloat(e.estimatedValue || "0") * (WIN_PROB[colId] || 0) / 100;
  }, 0);

  const uniqueAssignees = [...new Set(enquiries.map(e => e.assignedTo).filter(Boolean))];
  const customers = (parties as any[]).filter((p: any) => p.isCustomer);
  const logCallEnquiry = logCallEnquiryId ? enquiries.find(e => e.id === logCallEnquiryId) : null;

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales Pipeline</h1>
          <p className="text-sm text-muted-foreground">
            Total Active: <strong>{formatCr(totalActive)}</strong> · Weighted: <strong>{formatCr(totalWeighted)}</strong> · {activeEnqs.length} deals
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <Select value={filterAssigned} onValueChange={setFilterAssigned}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-assignee">
            <SelectValue placeholder="All Salespersons" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Salespersons</SelectItem>
            {uniqueAssignees.map(a => (
              <SelectItem key={a!} value={a!}>{userMap[a!] || a}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterCustomer} onValueChange={setFilterCustomer}>
          <SelectTrigger className="w-[200px]" data-testid="select-filter-customer">
            <SelectValue placeholder="All Customers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Customers</SelectItem>
            {customers.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filterStage} onValueChange={setFilterStage}>
          <SelectTrigger className="w-[160px]" data-testid="select-filter-stage">
            <SelectValue placeholder="All Stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Stages</SelectItem>
            {COLUMNS.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>

        <button
          className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${activeOnly ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border"}`}
          onClick={() => setActiveOnly(!activeOnly)}
          data-testid="toggle-active-only"
        >
          Active only
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
        {displayColumns.map(col => {
          const colEnquiries = getColEnquiries(col);
          const colValue = colEnquiries.reduce((s, e) => s + parseFloat(e.estimatedValue || "0"), 0);
          const prob = WIN_PROB[col.id] || 0;

          return (
            <div
              key={col.id}
              className={`flex-shrink-0 w-72 rounded-lg ${col.bgClass} flex flex-col`}
              onDragOver={e => e.preventDefault()}
              onDrop={e => handleDrop(e, col.id)}
              data-testid={`pipeline-col-${col.id}`}
            >
              {/* Column Header */}
              <div className={`rounded-t-lg px-3 py-2 ${col.headerClass}`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{col.label}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="text-xs bg-white/60">{colEnquiries.length}</Badge>
                    {prob > 0 && <span className="text-xs opacity-70">{prob}%</span>}
                  </div>
                </div>
                {colValue > 0 && (
                  <div className="text-xs opacity-70 mt-0.5">{formatCr(colValue)}</div>
                )}
              </div>

              {/* Cards */}
              <div className="flex-1 p-2 space-y-2 min-h-[200px]">
                {colEnquiries.map(enq => {
                  const customerName = getCustomerName(enq.customerId);
                  const daysInStage = differenceInDays(new Date(), new Date(enq.createdAt || new Date()));
                  const estVal = parseFloat(enq.estimatedValue || "0");
                  const weightedVal = estVal * prob / 100;
                  const daysColor = daysInStage >= 30 ? "text-red-600" : daysInStage >= 14 ? "text-amber-600" : "text-muted-foreground";
                  const assignedName = enq.assignedTo ? (userMap[enq.assignedTo] || enq.assignedTo) : null;
                  const salesOrder = salesOrderByEnquiry[enq.id];
                  const isFromLead = convertedEnquiryIds.has(enq.id);

                  return (
                    <div
                      key={enq.id}
                      draggable
                      onDragStart={e => handleDragStart(e, enq.id)}
                      className="bg-card rounded-md p-3 cursor-grab active:cursor-grabbing shadow-sm space-y-2 group"
                      data-testid={`pipeline-card-${enq.id}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <Link href={`/parties`}>
                          <span className="font-medium text-sm leading-tight hover:text-primary hover:underline cursor-pointer" data-testid={`pipeline-customer-${enq.id}`}>
                            {customerName}
                          </span>
                        </Link>
                        <span className="text-xs text-muted-foreground font-mono flex-shrink-0">{enq.enquiryNumber}</span>
                      </div>

                      {isFromLead && (
                        <Link href="/crm/leads">
                          <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200 cursor-pointer">From Lead</Badge>
                        </Link>
                      )}

                      {(enq as any).remarks && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{(enq as any).remarks}</p>
                      )}

                      <div className="text-sm font-semibold text-primary">{formatCr(estVal)}</div>

                      {weightedVal > 0 && (
                        <div className="text-xs text-muted-foreground">Weighted: {formatCr(weightedVal)}</div>
                      )}

                      {col.id === "WON" && salesOrder && (
                        <Link href={`/sales-orders?highlight=${salesOrder.id}`}>
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 cursor-pointer">
                            SO: {salesOrder.orderNumber}
                          </Badge>
                        </Link>
                      )}
                      {col.id === "WON" && !salesOrder && (
                        <Button
                          size="sm"
                          className="h-7 text-xs w-full"
                          variant="default"
                          disabled={convertToSoMutation.isPending && convertingEnquiryId === enq.id}
                          onClick={e => {
                            e.stopPropagation();
                            setConvertingEnquiryId(enq.id);
                            convertToSoMutation.mutate(enq.id);
                          }}
                          data-testid={`button-book-order-${enq.id}`}
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          {convertToSoMutation.isPending && convertingEnquiryId === enq.id
                            ? "Booking..."
                            : "Book Order"}
                        </Button>
                      )}

                      <div className="flex items-center justify-between flex-wrap gap-1">
                        <span className={`text-xs ${daysColor}`}>{daysInStage}d in stage</span>
                        {assignedName && (
                          <span className="text-xs text-muted-foreground truncate max-w-[100px]">{assignedName}</span>
                        )}
                      </div>

                      {/* Hover actions */}
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          title="Log Call"
                          onClick={() => setLogCallEnquiryId(enq.id)}
                          data-testid={`button-log-call-${enq.id}`}
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </Button>
                        <Link href={`/enquiries/${enq.id}/360`}>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            title="View 360°"
                            data-testid={`button-view-360-${enq.id}`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}

                {colEnquiries.length === 0 && (
                  <div className="text-xs text-muted-foreground text-center py-8">Drop deals here</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Win/Loss Modal */}
      <Dialog open={!!winLossModal} onOpenChange={open => { if (!open) setWinLossModal(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {winLossModal?.targetStatus === "WON"
                ? <><Trophy className="h-5 w-5 text-green-600" /> Close as Won</>
                : <><XCircle className="h-5 w-5 text-red-600" /> Close as Lost</>}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label>Outcome</Label>
              <Select value={winLossForm.outcome} onValueChange={v => setWinLossForm(f => ({ ...f, outcome: v, primaryReason: "" }))}>
                <SelectTrigger className="mt-1" data-testid="select-wl-outcome">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WON">Won</SelectItem>
                  <SelectItem value="LOST">Lost</SelectItem>
                  <SelectItem value="REGRET">Regret (No Quote)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Primary Reason *</Label>
              <Select value={winLossForm.primaryReason} onValueChange={v => setWinLossForm(f => ({ ...f, primaryReason: v }))}>
                <SelectTrigger className="mt-1" data-testid="select-wl-reason">
                  <SelectValue placeholder="Select reason..." />
                </SelectTrigger>
                <SelectContent>
                  {(winLossForm.outcome === "WON" ? WON_REASONS : LOST_REASONS).map(r => (
                    <SelectItem key={r} value={r}>{r.split("_").map(w => w[0] + w.slice(1).toLowerCase()).join(" ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Competitor Name</Label>
                <Input className="mt-1" value={winLossForm.competitorName} onChange={e => setWinLossForm(f => ({ ...f, competitorName: e.target.value }))} placeholder="Optional" data-testid="input-wl-competitor" />
              </div>
              <div>
                <Label>Their Price (₹)</Label>
                <Input className="mt-1" type="number" value={winLossForm.competitorPrice} onChange={e => setWinLossForm(f => ({ ...f, competitorPrice: e.target.value }))} placeholder="Optional" data-testid="input-wl-competitor-price" />
              </div>
            </div>

            <div>
              <Label>Our Final Price (₹)</Label>
              <Input className="mt-1" type="number" value={winLossForm.ourFinalPrice} onChange={e => setWinLossForm(f => ({ ...f, ourFinalPrice: e.target.value }))} data-testid="input-wl-our-price" />
            </div>

            <div>
              <Label>Lessons Learned</Label>
              <Textarea className="mt-1" value={winLossForm.lessonsLearned} onChange={e => setWinLossForm(f => ({ ...f, lessonsLearned: e.target.value }))} placeholder="What can we improve next time?" data-testid="textarea-wl-lessons" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setWinLossModal(null)}>Cancel</Button>
            <Button
              onClick={handleConfirmClose}
              disabled={!winLossForm.primaryReason || winLossMutation.isPending || updateMutation.isPending}
              data-testid="button-confirm-close"
            >
              Confirm Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Log Call Sheet */}
      <Sheet open={!!logCallEnquiryId} onOpenChange={open => { if (!open) setLogCallEnquiryId(null); }}>
        <SheetContent side="right" className="w-[520px] sm:max-w-[520px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              Log Activity — {logCallEnquiry ? getCustomerName(logCallEnquiry.customerId) : ""}
              {logCallEnquiry && <span className="text-sm font-normal text-muted-foreground ml-2">{logCallEnquiry.enquiryNumber}</span>}
            </SheetTitle>
          </SheetHeader>
          {logCallEnquiryId && (
            <div className="mt-4">
              <CrmActivityLog entityType="ENQUIRY" entityId={logCallEnquiryId} compact />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
