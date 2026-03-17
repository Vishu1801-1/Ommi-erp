import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Route, CheckCircle2, Loader2, Pencil, ClipboardList, AlertCircle, FileText, Shield } from "lucide-react";
import { RoutingWizardDialog, type ExistingStage } from "@/components/routing-wizard-dialog";
import { apiRequest } from "@/lib/queryClient";

type RoutingProduct = {
  id: string;
  part_number: string;
  part_name: string;
  customer_name?: string;
  customer_part_number?: string;
  drawing_number?: string;
  routing_status: string;
  stages_defined: number;
  stages_pending: number;
};

type WizardProduct = {
  id: string;
  partNumber: string;
  partName: string;
  customerName?: string;
  customerPartNumber?: string;
  drawingNumber?: string;
};

export function RoutingQueueCard() {
  const [, navigate] = useLocation();
  const { data: routingList = [], refetch } = useQuery<RoutingProduct[]>({
    queryKey: ["/api/engineering/routing-status"],
  });

  const noRouting = routingList.filter(p => p.routing_status === "NO_ROUTING");

  const [wizardProduct, setWizardProduct] = useState<WizardProduct | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"create" | "edit">("create");
  const [existingStages, setExistingStages] = useState<ExistingStage[]>([]);
  const [fetchingId, setFetchingId] = useState<string | null>(null);

  const handleSetupRouting = (p: RoutingProduct) => {
    setWizardProduct({
      id: p.id,
      partNumber: p.part_number,
      partName: p.part_name,
      customerName: p.customer_name,
      customerPartNumber: p.customer_part_number,
      drawingNumber: p.drawing_number,
    });
    setWizardMode("create");
    setExistingStages([]);
    setWizardOpen(true);
  };

  const handleEditRouting = async (p: RoutingProduct) => {
    setFetchingId(p.id);
    try {
      const res = await apiRequest("GET", `/api/products/${p.id}/process-stages`);
      const stages = await res.json();
      setWizardProduct({
        id: p.id,
        partNumber: p.part_number,
        partName: p.part_name,
        customerName: p.customer_name,
        customerPartNumber: p.customer_part_number,
        drawingNumber: p.drawing_number,
      });
      setWizardMode("edit");
      setExistingStages(
        stages.map((s: any) => ({
          id: s.id,
          stageType: s.stageType,
          sortOrder: s.sortOrder,
        }))
      );
      setWizardOpen(true);
    } finally {
      setFetchingId(null);
    }
  };

  const totalPending = noRouting.length;

  const noRoutingSlice = noRouting.slice(0, 8);
  const hiddenCount = noRouting.length - noRoutingSlice.length;

  const renderRow = (p: RoutingProduct, isEdit: boolean) => (
    <div
      key={p.id}
      data-testid={`routing-queue-item-${p.id}`}
      className="rounded-md border border-border p-3 space-y-2 hover-elevate"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono font-semibold text-sm truncate">{p.part_number}</p>
          <p className="text-xs text-muted-foreground truncate">
            {p.part_name}
            {p.customer_name ? ` · ${p.customer_name}` : ""}
          </p>
          {(p.customer_part_number || p.drawing_number) && (
            <p className="text-xs text-muted-foreground/60 truncate font-mono mt-0.5">
              {p.customer_part_number ? `Cust PN: ${p.customer_part_number}` : ""}
              {p.customer_part_number && p.drawing_number ? "  ·  " : ""}
              {p.drawing_number ? `Dwg: ${p.drawing_number}` : ""}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isEdit ? (
            <Button
              size="sm"
              variant="outline"
              data-testid={`btn-edit-routing-${p.id}`}
              disabled={fetchingId === p.id}
              onClick={() => handleEditRouting(p)}
            >
              {fetchingId === p.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Pencil className="w-3.5 h-3.5 mr-1" />
              )}
              Edit Routing
            </Button>
          ) : (
            <Button
              size="sm"
              data-testid={`btn-setup-routing-${p.id}`}
              onClick={() => handleSetupRouting(p)}
            >
              Set Up Routing
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            data-testid={`btn-open-workspace-${p.id}`}
            onClick={() => navigate(`/engineering/process-workspace?productId=${p.id}`)}
          >
            <ClipboardList className="w-3.5 h-3.5 mr-1" />
            Workspace
          </Button>
        </div>
      </div>
      {/* APQP status chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Badge
          variant="outline"
          className={`text-xs ${p.stages_defined > 0 ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400" : "border-muted-foreground/30 text-muted-foreground"}`}
          data-testid={`badge-apqp-flow-${p.id}`}
        >
          <FileText className="w-3 h-3 mr-1" />
          Process Flow: {p.stages_defined > 0 ? `${p.stages_defined} stages` : "Not started"}
        </Badge>
        <Badge
          variant="outline"
          className={`text-xs ${p.stages_pending > 0 ? "border-amber-500/40 text-amber-600 dark:text-amber-400" : p.stages_defined > 0 ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400" : "border-muted-foreground/30 text-muted-foreground"}`}
          data-testid={`badge-apqp-dept-${p.id}`}
        >
          <Shield className="w-3 h-3 mr-1" />
          {p.stages_pending > 0 ? `${p.stages_pending} dept pending` : p.stages_defined > 0 ? "Dept confirmed" : "No routing"}
        </Badge>
      </div>
    </div>
  );

  return (
    <>
      <Card data-testid="card-routing-queue">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Route className="w-4 h-4 text-amber-500" />
            Parts Awaiting Routing
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              data-testid="btn-open-workspace"
              onClick={() => navigate("/engineering/process-workspace")}
            >
              <ClipboardList className="w-3.5 h-3.5 mr-1.5" />
              Open Workspace
            </Button>
            <Badge variant="secondary">{totalPending} pending</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {totalPending === 0 ? (
            <div className="flex flex-col items-center gap-2 py-6 text-muted-foreground text-sm">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
              All products have routing defined
            </div>
          ) : (
            <div className="space-y-2">
              {noRoutingSlice.map(p => renderRow(p, false))}

              {hiddenCount > 0 && (
                <p className="text-center text-xs text-muted-foreground pt-1">
                  +{hiddenCount} more pending
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {wizardProduct && (
        <RoutingWizardDialog
          product={wizardProduct}
          open={wizardOpen}
          onOpenChange={setWizardOpen}
          onSuccess={() => refetch()}
          mode={wizardMode}
          existingStages={existingStages}
        />
      )}

    </>
  );
}
