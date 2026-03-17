import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { PROCESS_STAGE_ORDER, PROCESS_STAGE_LABELS } from "@shared/schema";
import {
  Package,
  Scissors,
  Hammer,
  Flame,
  Wind,
  Settings2,
  Paintbrush,
  Tag,
  ClipboardCheck,
  Truck,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Plus,
  X,
  Zap,
  FlaskConical,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const STAGE_ICONS: Record<string, LucideIcon> = {
  RM_PURCHASE: Package,
  CUTTING: Scissors,
  FORGING: Hammer,
  HEAT_TREATMENT: Flame,
  SHOT_BLASTING: Wind,
  SHOT_PEENING: Zap,
  ACID_PICKLING: FlaskConical,
  FETTLING: Settings2,
  MACHINING: Settings2,
  SURFACE_FINISHING: Paintbrush,
  PRODUCT_MARKING: Tag,
  INSPECTION: ClipboardCheck,
  PACKAGING_DISPATCH: Truck,
};

type SeqStage = { key: string; stageType: string };

export interface ExistingStage {
  id: string;
  stageType: string;
  sortOrder: number;
}

interface Product {
  id: string;
  partNumber: string;
  partName: string;
  customerName?: string;
  customerPartNumber?: string;
  drawingNumber?: string;
}

interface Props {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  mode?: "create" | "edit";
  existingStages?: ExistingStage[];
}

export function RoutingWizardDialog({
  product,
  open,
  onOpenChange,
  onSuccess,
  mode = "create",
  existingStages = [],
}: Props) {
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [sequence, setSequence] = useState<SeqStage[]>([]);
  const keyCounter = useRef(0);

  useEffect(() => {
    if (!open) {
      setStep(1);
      setSequence([]);
      keyCounter.current = 0;
      return;
    }
    if (mode === "edit" && existingStages.length > 0) {
      const sorted = [...existingStages].sort((a, b) => a.sortOrder - b.sortOrder);
      setSequence(
        sorted.map(s => ({ key: String(keyCounter.current++), stageType: s.stageType }))
      );
    } else {
      setSequence([]);
    }
    setStep(1);
  }, [open]);

  const appendStage = (stageType: string) => {
    setSequence(prev => [...prev, { key: String(keyCounter.current++), stageType }]);
  };

  const removeStage = (key: string) => {
    setSequence(prev => prev.filter(s => s.key !== key));
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (mode === "edit" && existingStages.length > 0) {
        for (const s of existingStages) {
          await apiRequest("DELETE", `/api/products/${product.id}/process-stages/${s.id}`, undefined);
        }
      }
      for (let i = 0; i < sequence.length; i++) {
        await apiRequest("POST", `/api/products/${product.id}/stages`, {
          stageType: sequence[i].stageType,
          sortOrder: i + 1,
          stageStatus: "NOT_STARTED",
        });
      }
      await apiRequest("POST", `/api/products/${product.id}/routing/notify`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/engineering/routing-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept"] });
      toast({
        title: mode === "edit" ? "Routing updated" : "Routing created",
        description: `${sequence.length} stage${sequence.length !== 1 ? "s" : ""} saved — relevant departments notified via Integration Hub`,
      });
      onSuccess();
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: mode === "edit" ? "Failed to update routing" : "Failed to create routing",
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="font-mono text-base">
            {mode === "edit" ? "Edit Routing" : "Create Routing"} — {product.partNumber}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {product.partName}
            {product.customerName ? ` · ${product.customerName}` : ""}
          </DialogDescription>
          {(product.customerPartNumber || product.drawingNumber) && (
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-1">
              {product.customerPartNumber && (
                <span>
                  <span className="opacity-60">Cust PN</span>{" "}
                  <span className="font-mono">{product.customerPartNumber}</span>
                </span>
              )}
              {product.drawingNumber && (
                <span>
                  <span className="opacity-60">Drawing</span>{" "}
                  <span className="font-mono">{product.drawingNumber}</span>
                </span>
              )}
            </div>
          )}
        </DialogHeader>

        <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
          <span className={step === 1 ? "text-foreground font-medium" : ""}>
            Step 1: Build Sequence
          </span>
          <ArrowRight className="w-3 h-3" />
          <span className={step === 2 ? "text-foreground font-medium" : ""}>
            Step 2: Review & Confirm
          </span>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">
          {step === 1 ? (
            <div className="space-y-4 py-1 pr-1">
              {/* Section A: Stage picker */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Add stages to the routing sequence
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PROCESS_STAGE_ORDER.map(stageType => {
                    const Icon = STAGE_ICONS[stageType] ?? Package;
                    return (
                      <Button
                        key={stageType}
                        variant="outline"
                        size="sm"
                        data-testid={`add-stage-${stageType}`}
                        onClick={() => appendStage(stageType)}
                        className="justify-start gap-2 h-8 text-xs"
                      >
                        <Plus className="w-3 h-3 shrink-0 text-muted-foreground" />
                        <Icon className="w-3 h-3 shrink-0 text-muted-foreground" />
                        <span className="truncate">{PROCESS_STAGE_LABELS[stageType]}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Section B: Ordered sequence */}
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Routing sequence{" "}
                  <span className="normal-case font-normal">
                    ({sequence.length} {sequence.length === 1 ? "stage" : "stages"})
                  </span>
                </p>
                {sequence.length === 0 ? (
                  <div className="border border-dashed border-border rounded-md py-6 text-center text-xs text-muted-foreground">
                    Click the buttons above to build the routing sequence
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {sequence.map((stage, idx) => {
                      const Icon = STAGE_ICONS[stage.stageType] ?? Package;
                      return (
                        <div
                          key={stage.key}
                          data-testid={`seq-row-${stage.key}`}
                          className="flex items-center gap-2.5 rounded-md border border-border px-3 py-2"
                        >
                          <Badge
                            variant="secondary"
                            className="shrink-0 w-5 h-5 flex items-center justify-center p-0 text-xs rounded-full"
                          >
                            {idx + 1}
                          </Badge>
                          <Icon className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                          <span className="flex-1 text-sm truncate">
                            {PROCESS_STAGE_LABELS[stage.stageType]}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            data-testid={`remove-stage-${stage.key}`}
                            onClick={() => removeStage(stage.key)}
                            className="shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3 py-1 pr-1">
              <p className="text-sm text-muted-foreground">
                {sequence.length} stage{sequence.length !== 1 ? "s" : ""} will be{" "}
                {mode === "edit" ? "applied in this updated manufacturing order:" : "created in this manufacturing order:"}
              </p>
              <div className="space-y-2">
                {sequence.map((stage, idx) => {
                  const Icon = STAGE_ICONS[stage.stageType] ?? Package;
                  return (
                    <div
                      key={stage.key}
                      className="flex items-center gap-3 p-3 rounded-md border border-border"
                    >
                      <Badge
                        variant="secondary"
                        className="shrink-0 w-6 h-6 flex items-center justify-center p-0 text-xs rounded-full"
                      >
                        {idx + 1}
                      </Badge>
                      <Icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">
                          {PROCESS_STAGE_LABELS[stage.stageType]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Department configures detailed parameters
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground pt-1 border-t border-border">
                {mode === "edit"
                  ? "Existing NOT_STARTED stages will be replaced with this new sequence."
                  : "Departments will see these as pending configuration tasks on their dashboards."}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
          {step === 1 ? (
            <>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                data-testid="btn-wizard-next"
                disabled={sequence.length === 0}
                onClick={() => setStep(2)}
              >
                Next <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button
                data-testid="btn-wizard-confirm"
                disabled={isPending}
                onClick={() => mutate()}
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    {mode === "edit" ? "Updating..." : "Creating..."}
                  </>
                ) : mode === "edit" ? (
                  "Confirm routing update"
                ) : (
                  "Confirm & Create"
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
