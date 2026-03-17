import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface RFQLine {
  id: string;
  description: string;
  quantity: string;
  uom: string;
  lineNumber: number;
}

interface VendorQuotationLine {
  id: string;
  rfqLineId: string;
  unitPrice: string;
  lineTotal: string;
  discount?: string;
  gstRate?: string;
}

interface VendorQuotation {
  id: string;
  rfqId: string;
  supplierId: string;
  totalAmount: string;
  rank: string | null;
  convertedToPO: boolean;
  paymentTermsDays?: number;
  deliveryDays?: number;
  lines: VendorQuotationLine[];
}

export default function QuotationComparisonPage() {
  const { rfqId } = useParams<{ rfqId: string }>();
  const { toast } = useToast();
  const [convertedPO, setConvertedPO] = useState<{ poNumber: string; poId: string } | null>(null);

  const { data: rfqDetail, isLoading: isLoadingRFQ } = useQuery<any>({
    queryKey: [`/api/scm/rfq/${rfqId}`],
    enabled: !!rfqId,
  });

  // Fix: use string key so fetcher builds correct URL with query param
  const { data: quotations, isLoading: isLoadingQuotes } = useQuery<VendorQuotation[]>({
    queryKey: [`/api/scm/vendor-quotations?rfqId=${rfqId}`],
    enabled: !!rfqId,
  });

  const { data: parties } = useQuery<any[]>({ queryKey: ["/api/parties"] });

  const rfqLines: RFQLine[] = rfqDetail?.lines || [];

  const selectWinnerMutation = useMutation({
    mutationFn: async (quotationId: string) => {
      await apiRequest("PATCH", `/api/scm/vendor-quotations/${quotationId}/select`);
      const res = await apiRequest("POST", `/api/scm/rfq/${rfqId}/convert-to-po`, { quotationId });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/scm/vendor-quotations?rfqId=${rfqId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/scm/rfq/${rfqId}`] });
      setConvertedPO({ poNumber: data.poNumber, poId: data.poId });
      toast({ title: "Winner Selected", description: `PO ${data.poNumber} created successfully.` });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  // Compute L1/L2/L3 ranks by total amount ascending
  const rankedQuotations = quotations ? [...quotations].sort((a, b) => parseFloat(a.totalAmount) - parseFloat(b.totalAmount)) : [];

  const getRank = (id: string) => {
    const idx = rankedQuotations.findIndex(q => q.id === id);
    if (idx === 0) return "L1";
    if (idx === 1) return "L2";
    if (idx === 2) return "L3";
    return `L${idx + 1}`;
  };

  const getRankBadge = (id: string, selected: boolean) => {
    if (selected) return <Badge className="bg-primary text-primary-foreground">SELECTED</Badge>;
    const rank = getRank(id);
    const colors: Record<string, string> = {
      L1: "bg-green-100 text-green-800",
      L2: "bg-blue-100 text-blue-800",
      L3: "bg-amber-100 text-amber-800",
    };
    return <Badge className={cn(colors[rank] || "bg-muted text-muted-foreground")} data-testid={`rank-badge-${rank}`}>{rank}</Badge>;
  };

  const getPriceCellClass = (price: number, rfqLineId: string) => {
    const allPrices = (quotations || []).map(q => {
      const line = q.lines.find(l => l.rfqLineId === rfqLineId);
      return line ? parseFloat(line.unitPrice) : Infinity;
    }).filter(p => p !== Infinity);

    if (allPrices.length < 2) return "";
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);

    if (price === minPrice) return "bg-green-50 text-green-700 font-medium";
    if (price === maxPrice) return "bg-red-50 text-red-700";
    return "";
  };

  const getSupplierName = (supplierId: string) => {
    return parties?.find(p => p.id === supplierId)?.partyName || `Supplier ${supplierId.slice(0, 6)}`;
  };

  if (isLoadingRFQ || isLoadingQuotes) {
    return <div className="p-8 text-center text-muted-foreground">Loading comparison data...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/scm/rfq">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold" data-testid="text-page-title">Quotation Comparison</h1>
          </div>
          <p className="text-muted-foreground ml-10">RFQ: {rfqDetail?.rfqNumber} — {rfqDetail?.materialCategory}</p>
        </div>
        {convertedPO && (
          <div className="flex items-center gap-2 p-3 rounded-md border border-green-200 bg-green-50 dark:bg-green-900/10">
            <Check className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-700 dark:text-green-400">
              PO Created: {convertedPO.poNumber}
            </span>
            <Link href="/scm/purchase-orders">
              <Button size="sm" variant="outline" data-testid="button-view-po">View PO</Button>
            </Link>
          </div>
        )}
      </div>

      {(quotations?.length === 0 || !quotations) ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            No quotations received for this RFQ yet. Use "Enter Quotation" on the RFQ list page to record supplier responses.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Comparison Grid</CardTitle>
            <CardDescription>Lowest price per line highlighted in green, highest in red. L1 = overall lowest total.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full overflow-auto">
              <Table className="border" data-testid="table-comparison">
                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="min-w-[220px] bg-muted/50 sticky left-0 z-20">RFQ Lines</TableHead>
                    {quotations.map(q => (
                      <TableHead key={q.id} className="min-w-[200px] border-l text-center">
                        <div className="flex flex-col items-center gap-1 py-1">
                          <span className="font-bold text-sm">{getSupplierName(q.supplierId)}</span>
                          {getRankBadge(q.id, q.rank === "SELECTED")}
                          {q.deliveryDays && <span className="text-[10px] text-muted-foreground">{q.deliveryDays}d delivery</span>}
                          <Button
                            size="sm"
                            variant={q.rank === "SELECTED" ? "default" : "outline"}
                            className="mt-1"
                            onClick={() => selectWinnerMutation.mutate(q.id)}
                            disabled={selectWinnerMutation.isPending || !!convertedPO}
                            data-testid={`button-select-winner-${q.id}`}
                          >
                            {q.rank === "SELECTED" ? <><Check className="h-3 w-3 mr-1" />Winner</> : "Select Winner"}
                          </Button>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rfqLines.map(line => (
                    <TableRow key={line.id}>
                      <TableCell className="bg-background sticky left-0 z-10 font-medium">
                        <div className="flex flex-col">
                          <span>{line.description || `Line ${line.lineNumber}`}</span>
                          <span className="text-xs text-muted-foreground">Qty: {line.quantity} {line.uom}</span>
                        </div>
                      </TableCell>
                      {quotations.map(q => {
                        const quoteLine = q.lines.find(l => l.rfqLineId === line.id);
                        const price = quoteLine ? parseFloat(quoteLine.unitPrice) : null;
                        return (
                          <TableCell
                            key={`${q.id}-${line.id}`}
                            className={cn("text-center border-l", price ? getPriceCellClass(price, line.id) : "")}
                            data-testid={`cell-price-${line.id}-${q.id}`}
                          >
                            {price ? (
                              <div className="flex flex-col">
                                <span className="text-base font-mono">₹{price.toLocaleString()}</span>
                                <span className="text-xs opacity-70">
                                  Total: ₹{parseFloat(quoteLine!.lineTotal).toLocaleString()}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted-foreground italic text-sm">No Quote</span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                  <TableRow className="bg-muted/30 font-bold">
                    <TableCell className="sticky left-0 bg-muted/30">Total Quote Amount</TableCell>
                    {quotations.map(q => (
                      <TableCell key={q.id} className="text-center border-l font-mono text-base" data-testid={`total-quote-${q.id}`}>
                        ₹{parseFloat(q.totalAmount).toLocaleString()}
                      </TableCell>
                    ))}
                  </TableRow>
                  {quotations.some(q => q.paymentTermsDays) && (
                    <TableRow className="bg-muted/10">
                      <TableCell className="sticky left-0 bg-muted/10 text-sm text-muted-foreground">Payment Terms</TableCell>
                      {quotations.map(q => (
                        <TableCell key={q.id} className="text-center border-l text-sm text-muted-foreground">
                          {q.paymentTermsDays ? `${q.paymentTermsDays} days` : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
