import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CostingMasterRate } from "@shared/schema";

const PROCESS_TYPES = [
  { code: "ODF", label: "ODF" },
  { code: "CDF", label: "CDF" },
  { code: "BAR_STOCK", label: "Bar Stock" },
  { code: "PARTIAL_FORGE", label: "Partial Forge" },
  { code: "RING_ROLLING_350", label: "Ring Rolling 350" },
  { code: "RING_ROLLING_500", label: "Ring Rolling 500" },
  { code: "RING_ROLLING_750", label: "Ring Rolling 750" },
];

const HT_TYPES = [
  { code: "N", label: "Normalizing (N)" },
  { code: "QT", label: "Quench & Temper (Q&T)" },
  { code: "NT", label: "Normalize & Temper (NT)" },
  { code: "N_QT", label: "N + Q&T" },
  { code: "SOLUTION", label: "Solution Treatment" },
  { code: "AS_FORGED", label: "As Forged" },
  { code: "ANNEALING", label: "Annealing" },
  { code: "AL_SOLUTION", label: "Al Solution" },
];

const OVERHEAD_TYPES = [
  { code: "OVERHEAD", label: "Overhead", note: "% applied to (RM + Mfg + PostProcess + Packing)" },
  { code: "ICC", label: "ICC", note: "Internal Capital Cost %" },
  { code: "INTEREST", label: "Interest on Credit", note: "% per year (applied as: base × rate / 365 × paymentDays)" },
  { code: "PROFIT", label: "Profit Margin", note: "% applied to (RM + Mfg + PostProcess + Packing)" },
  { code: "PROCESS_REJECTION", label: "Process Rejection", note: "% applied to RM sub-total" },
];

const MATERIAL_TYPES = [
  { code: "CARBON", label: "Carbon" },
  { code: "STAINLESS", label: "Stainless" },
  { code: "NON_FERROUS", label: "Non-Ferrous" },
];

type RateLookupKey = string;

function buildLookupKey(rateType: string, rateCode: string, materialType: string | null): RateLookupKey {
  return `${rateType}|${rateCode}|${materialType || ""}`;
}

function buildRateLookup(rates: CostingMasterRate[]): Map<RateLookupKey, CostingMasterRate> {
  const map = new Map<RateLookupKey, CostingMasterRate>();
  for (const rate of rates) {
    const key = buildLookupKey(rate.rateType, rate.rateCode, rate.materialType);
    map.set(key, rate);
  }
  return map;
}

function RateInput({
  rate,
  rateType,
  rateCode,
  rateName,
  materialType,
  rateUnit,
  onSave,
  testId,
}: {
  rate: CostingMasterRate | undefined;
  rateType: string;
  rateCode: string;
  rateName: string;
  materialType: string | null;
  rateUnit: string;
  onSave: (params: { id?: string; rateType: string; rateCode: string; rateName: string; materialType: string | null; rateUnit: string; value: string }) => void;
  testId: string;
}) {
  const [localValue, setLocalValue] = useState<string | null>(null);
  const currentValue = rate ? parseFloat(rate.rateValue).toFixed(2) : "";
  const displayValue = localValue !== null ? localValue : currentValue;

  const handleFocus = useCallback(() => {
    setLocalValue(currentValue);
  }, [currentValue]);

  const handleBlur = useCallback(() => {
    if (localValue === null) return;
    const trimmed = localValue.trim();
    if (trimmed === currentValue || (trimmed === "" && currentValue === "")) {
      setLocalValue(null);
      return;
    }
    if (trimmed === "") {
      setLocalValue(null);
      return;
    }
    onSave({
      id: rate?.id,
      rateType,
      rateCode,
      rateName,
      materialType,
      rateUnit,
      value: trimmed,
    });
    setLocalValue(null);
  }, [localValue, currentValue, rate, rateType, rateCode, rateName, materialType, rateUnit, onSave]);

  return (
    <Input
      type="number"
      step="0.01"
      value={displayValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholder="-"
      className="h-8 w-24 text-right [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      data-testid={testId}
    />
  );
}

export default function CostingRatesPage() {
  const { toast } = useToast();

  const { data: rates = [], isLoading } = useQuery<CostingMasterRate[]>({
    queryKey: ["/api/costing-master-rates"],
  });

  const rateLookup = buildRateLookup(rates);

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/costing-master-rates/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/costing-master-rates"] });
      toast({ title: "Rate updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update rate", description: error.message, variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/costing-master-rates", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/costing-master-rates"] });
      toast({ title: "Rate created" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create rate", description: error.message, variant: "destructive" });
    },
  });

  const handleSave = useCallback((params: {
    id?: string;
    rateType: string;
    rateCode: string;
    rateName: string;
    materialType: string | null;
    rateUnit: string;
    value: string;
  }) => {
    const numVal = parseFloat(params.value);
    if (isNaN(numVal)) return;

    if (params.id) {
      updateMutation.mutate({
        id: params.id,
        data: { rateValue: numVal.toFixed(4) },
      });
    } else {
      createMutation.mutate({
        rateType: params.rateType,
        rateCode: params.rateCode,
        rateName: params.rateName,
        materialType: params.materialType,
        rateValue: numVal.toFixed(4),
        rateUnit: params.rateUnit,
        isActive: true,
      });
    }
  }, [updateMutation, createMutation]);

  function getRate(rateType: string, rateCode: string, materialType: string | null) {
    return rateLookup.get(buildLookupKey(rateType, rateCode, materialType));
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Manufacturing Costing Rates</h1>
        <p className="text-muted-foreground mt-1">
          Rate card for forging, heating, cutting, heat treatment, and overhead rates. Edit values inline — changes save on blur.
        </p>
      </div>

      {/* ── Forging & Heating Rates ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <CardTitle>Forging &amp; Heating Rates</CardTitle>
            <Badge variant="secondary">Rs/Kg of cut material weight</Badge>
          </div>
          <CardDescription>
            Rates per kilogram for forging and heating operations by process type and material type (Carbon / Stainless / Non-Ferrous).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Process Type</TableHead>
                  <TableHead className="text-right bg-blue-50 dark:bg-blue-950/30">Carbon Forging</TableHead>
                  <TableHead className="text-right bg-blue-50 dark:bg-blue-950/30">Carbon Heating</TableHead>
                  <TableHead className="text-right bg-amber-50 dark:bg-amber-950/30">Stainless Forging</TableHead>
                  <TableHead className="text-right bg-amber-50 dark:bg-amber-950/30">Stainless Heating</TableHead>
                  <TableHead className="text-right bg-green-50 dark:bg-green-950/30">Non-Ferrous Forging</TableHead>
                  <TableHead className="text-right bg-green-50 dark:bg-green-950/30">Non-Ferrous Heating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PROCESS_TYPES.map((proc) => (
                  <TableRow key={proc.code} data-testid={`row-process-${proc.code}`}>
                    <TableCell className="font-medium" data-testid={`text-process-label-${proc.code}`}>
                      {proc.label}
                    </TableCell>
                    <TableCell className="text-right bg-blue-50/40 dark:bg-blue-950/10">
                      <RateInput
                        rate={getRate("FORGING", proc.code, "CARBON")}
                        rateType="FORGING" rateCode={proc.code}
                        rateName={`Forging - ${proc.label}`}
                        materialType="CARBON" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-forging-carbon-${proc.code}`}
                      />
                    </TableCell>
                    <TableCell className="text-right bg-blue-50/40 dark:bg-blue-950/10">
                      <RateInput
                        rate={getRate("HEATING", proc.code, "CARBON")}
                        rateType="HEATING" rateCode={proc.code}
                        rateName={`Heating - ${proc.label}`}
                        materialType="CARBON" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-heating-carbon-${proc.code}`}
                      />
                    </TableCell>
                    <TableCell className="text-right bg-amber-50/40 dark:bg-amber-950/10">
                      <RateInput
                        rate={getRate("FORGING", proc.code, "STAINLESS")}
                        rateType="FORGING" rateCode={proc.code}
                        rateName={`Forging - ${proc.label}`}
                        materialType="STAINLESS" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-forging-stainless-${proc.code}`}
                      />
                    </TableCell>
                    <TableCell className="text-right bg-amber-50/40 dark:bg-amber-950/10">
                      <RateInput
                        rate={getRate("HEATING", proc.code, "STAINLESS")}
                        rateType="HEATING" rateCode={proc.code}
                        rateName={`Heating - ${proc.label}`}
                        materialType="STAINLESS" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-heating-stainless-${proc.code}`}
                      />
                    </TableCell>
                    <TableCell className="text-right bg-green-50/40 dark:bg-green-950/10">
                      <RateInput
                        rate={getRate("FORGING", proc.code, "NON_FERROUS")}
                        rateType="FORGING" rateCode={proc.code}
                        rateName={`Forging - ${proc.label}`}
                        materialType="NON_FERROUS" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-forging-nonferrous-${proc.code}`}
                      />
                    </TableCell>
                    <TableCell className="text-right bg-green-50/40 dark:bg-green-950/10">
                      <RateInput
                        rate={getRate("HEATING", proc.code, "NON_FERROUS")}
                        rateType="HEATING" rateCode={proc.code}
                        rateName={`Heating - ${proc.label}`}
                        materialType="NON_FERROUS" rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-heating-nonferrous-${proc.code}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ── Cutting Scrap Rates ── */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <CardTitle>Cutting Scrap Rates</CardTitle>
            <Badge variant="secondary">Rs/Kg</Badge>
          </div>
          <CardDescription>
            Scrap value per kg used to calculate cutting cost: <code className="text-xs bg-muted px-1 rounded">(rmSection² / 100 × 0.785) × scrapRate</code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material Type</TableHead>
                <TableHead className="text-right">Scrap Rate (Rs/Kg)</TableHead>
                <TableHead className="text-right text-muted-foreground text-xs">Used For</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MATERIAL_TYPES.map((mat) => (
                <TableRow key={mat.code} data-testid={`row-cutting-scrap-${mat.code}`}>
                  <TableCell className="font-medium">{mat.label}</TableCell>
                  <TableCell className="text-right">
                    <RateInput
                      rate={getRate("CUTTING_SCRAP", "CUTTING_SCRAP", mat.code)}
                      rateType="CUTTING_SCRAP" rateCode="CUTTING_SCRAP"
                      rateName={`Cutting Scrap Rate - ${mat.label}`}
                      materialType={mat.code} rateUnit="PER_KG"
                      onSave={handleSave}
                      testId={`input-cutting-scrap-${mat.code}`}
                    />
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-xs">Cutting cost formula</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── HT Rates ── */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle>Heat Treatment Rates</CardTitle>
              <Badge variant="secondary">Rs/Kg of nett weight</Badge>
            </div>
            <CardDescription>
              Applied uniformly across all material types.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>HT Process</TableHead>
                  <TableHead className="text-right">Rate (Rs/Kg)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {HT_TYPES.map((ht) => (
                  <TableRow key={ht.code} data-testid={`row-ht-${ht.code}`}>
                    <TableCell className="font-medium" data-testid={`text-ht-label-${ht.code}`}>
                      {ht.label}
                    </TableCell>
                    <TableCell className="text-right">
                      <RateInput
                        rate={getRate("HT", ht.code, null)}
                        rateType="HT" rateCode={ht.code}
                        rateName={ht.label}
                        materialType={null} rateUnit="PER_KG"
                        onSave={handleSave}
                        testId={`input-ht-${ht.code}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* ── Secondary Process Rates ── */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle>Secondary Process Rates</CardTitle>
              </div>
              <CardDescription>
                Rates for trimming, coining, and pre-forming operations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Process</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right text-xs">Unit / Applied When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow data-testid="row-trimming">
                    <TableCell>
                      <div className="font-medium">Trimming</div>
                      <div className="text-xs text-muted-foreground">CDF process only</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <RateInput
                        rate={getRate("TRIMMING", "TRIMMING", null)}
                        rateType="TRIMMING" rateCode="TRIMMING"
                        rateName="Trimming"
                        materialType={null} rateUnit="PER_KG"
                        onSave={handleSave}
                        testId="input-trimming"
                      />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs">Rs/kg cut wt</TableCell>
                  </TableRow>
                  <TableRow data-testid="row-coining">
                    <TableCell>
                      <div className="font-medium">Coining</div>
                      <div className="text-xs text-muted-foreground">When coining = Yes</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <RateInput
                        rate={getRate("COINING", "COINING", null)}
                        rateType="COINING" rateCode="COINING"
                        rateName="Coining Rate"
                        materialType={null} rateUnit="PER_KG"
                        onSave={handleSave}
                        testId="input-coining"
                      />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs">Rs/kg cut wt</TableCell>
                  </TableRow>
                  <TableRow data-testid="row-preforming">
                    <TableCell>
                      <div className="font-medium">Pre-forming</div>
                      <div className="text-xs text-muted-foreground">When pre-forming = Yes</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <RateInput
                        rate={getRate("PREFORMING", "PREFORMING", null)}
                        rateType="PREFORMING" rateCode="PREFORMING"
                        rateName="Pre-forming"
                        materialType={null} rateUnit="PERCENT"
                        onSave={handleSave}
                        testId="input-preforming"
                      />
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs">% of forging cost</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* ── Overhead & Margin ── */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle>Overhead &amp; Margin</CardTitle>
                <Badge variant="secondary">%</Badge>
              </div>
              <CardDescription>
                All percentages applied to the same base (RM + Mfg + Post-Process + Packing) — additive, not compounding.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Rate (%)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {OVERHEAD_TYPES.map((oh) => (
                    <TableRow key={oh.code} data-testid={`row-overhead-${oh.code}`}>
                      <TableCell>
                        <div className="font-medium" data-testid={`text-overhead-label-${oh.code}`}>{oh.label}</div>
                        <div className="text-xs text-muted-foreground">{oh.note}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <RateInput
                          rate={getRate("OVERHEAD", oh.code, null)}
                          rateType="OVERHEAD" rateCode={oh.code}
                          rateName={oh.label}
                          materialType={null} rateUnit="PERCENT"
                          onSave={handleSave}
                          testId={`input-overhead-${oh.code}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
