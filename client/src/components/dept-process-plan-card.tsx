import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  ClipboardList,
  Settings,
  Clock,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { SubProcessWizardDialog } from "@/components/sub-process-wizard-dialog";

const STAGE_TYPE_LABELS: Record<string, string> = {
  CUTTING: "Cutting",
  FORGING: "Forging",
  HEATING: "Heating",
  TRIMMING: "Trimming",
  HEAT_TREATMENT: "Heat Treatment",
  SHOT_BLASTING: "Shot Blasting",
  FETTLING: "Fettling",
  INSPECTION: "Punching & ID",
  MACHINING: "Machine Shop",
  SURFACE_FINISHING: "Surface Finishing",
  PACKAGING_DISPATCH: "Packing",
};

interface Props {
  stageType: string;
  deptLabel: string;
}

interface PlanEntry {
  productId: string;
  partNumber: string;
  partName: string;
  customerPartNumber?: string;
  stageId: string;
  stageType: string;
  stageStatus: string;
  cycleTimeSeconds?: number;
  setupTimeMinutes?: number;
  batchSize?: number;
  specialInstructions?: string;
  deptConfirmedAt?: string;
  deptConfirmedBy?: string;
  ppeRequired?: string[];
  safetyNotes?: string;
  subOps: any[];
}

export function DeptProcessPlanCard({ stageType, deptLabel }: Props) {
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardProductId, setWizardProductId] = useState<string | undefined>();

  const { data: plans = [], isLoading } = useQuery<PlanEntry[]>({
    queryKey: ["/api/mes/dept", stageType, "process-plans"],
    queryFn: () => fetch(`/api/mes/dept/${stageType}/process-plans`).then(r => r.json()),
  });

  const productGroups = plans.reduce<Record<string, PlanEntry[]>>((acc, p) => {
    if (!acc[p.productId]) acc[p.productId] = [];
    acc[p.productId].push(p);
    return acc;
  }, {});

  const pendingGroups = Object.entries(productGroups).filter(([, entries]) =>
    !entries.some(e => e.deptConfirmedAt)
  );

  const openWizardForProduct = (productId?: string) => {
    setWizardProductId(productId);
    setWizardOpen(true);
  };

  const pendingCount = pendingGroups.length;

  return (
    <>
      <Card data-testid="card-process-plans">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-500" />
            Process Plans
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              data-testid="button-open-process-plan-wizard"
              onClick={() => openWizardForProduct(undefined)}
            >
              <Settings className="w-3.5 h-3.5 mr-1.5" />
              Configure
            </Button>
            <Badge variant="secondary">{pendingCount} pending</Badge>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading && (
            <p className="text-sm text-muted-foreground py-4 text-center">Loading process plans...</p>
          )}

          {!isLoading && pendingCount === 0 && (
            <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground text-sm">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
              All process plans confirmed
            </div>
          )}

          {!isLoading && pendingCount > 0 && (
            <div className="space-y-2">
              {pendingGroups.map(([productId, entries]) => {
                const first = entries[0];
                const allSubOps = entries.flatMap(e => e.subOps);

                return (
                  <div
                    key={productId}
                    data-testid={`process-plan-row-${productId}`}
                    className="rounded-md border border-border p-3 hover-elevate cursor-pointer"
                    onClick={() => openWizardForProduct(productId)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-mono font-semibold text-sm truncate">{first.partNumber}</p>
                          <p className="text-xs text-muted-foreground truncate">{first.partName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {allSubOps.length > 0 ? (
                          <Badge
                            variant="outline"
                            className="text-xs border-amber-500/40 text-amber-600 dark:text-amber-400 no-default-active-elevate"
                            data-testid={`badge-plan-status-${productId}`}
                          >
                            <Clock className="w-3 h-3 mr-1" />
                            {allSubOps.length} op{allSubOps.length !== 1 ? "s" : ""} · Pending
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-xs border-muted-foreground/30 text-muted-foreground no-default-active-elevate"
                            data-testid={`badge-plan-status-${productId}`}
                          >
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Not configured
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <SubProcessWizardDialog
        stageType={stageType}
        open={wizardOpen}
        onOpenChange={open => {
          setWizardOpen(open);
          if (!open) setWizardProductId(undefined);
        }}
        initialProductId={wizardProductId}
      />
    </>
  );
}
