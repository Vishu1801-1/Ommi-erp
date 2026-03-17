import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BookOpen, CheckCircle2, XCircle, AlertTriangle, Gauge, ChevronDown, ChevronRight, Shield } from "lucide-react";

const WARN_COLORS: Record<string, string> = {
  WARNING: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 text-red-800 dark:text-red-300",
  CAUTION: "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300",
  INFO: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300",
};

type StageOp = {
  id: string;
  operationName: string;
  operationNumber: number;
  machineType?: string;
  processCharacteristics?: Array<{ id?: string; parameterName: string; target?: string; min?: string; max?: string; unit?: string }>;
  workInstructionSteps?: Array<{ stepNumber: number; instruction: string; criticalNote?: string; warningLevel?: string }>;
  ppeRequired?: string[];
  inProcessInspection?: boolean;
  inspectionNotes?: string;
};

type StageWithOps = {
  id: string;
  stageType: string;
  processNumber?: number;
  ppeRequired?: string[];
  safetyNotes?: string;
  ops: StageOp[];
};

function WISheetContent({ stages }: { stages: StageWithOps[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(
    stages.flatMap(s => s.ops.map(o => o.id))
  ));
  const toggle = (id: string) => setExpanded(prev => {
    const n = new Set(prev);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const allPPE = Array.from(new Set(stages.flatMap(s => s.ppeRequired || [])));

  return (
    <div className="space-y-4">
      {allPPE.length > 0 && (
        <div className="rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2">
          <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1.5 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" /> Required PPE
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allPPE.map(p => (
              <Badge key={p} variant="outline" className="text-xs border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400">
                {p.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {stages.map(stage => (
        <div key={stage.id}>
          {stage.safetyNotes && (
            <div className="mb-2 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 inline mr-1.5" />
              {stage.safetyNotes}
            </div>
          )}
          {stage.ops.map(op => {
            const isExpanded = expanded.has(op.id);
            const hasWI = (op.workInstructionSteps?.length || 0) > 0;
            return (
              <div key={op.id} className="border border-border rounded-md mb-2 overflow-hidden">
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-2.5 hover-elevate text-left"
                  onClick={() => toggle(op.id)}
                  data-testid={`wi-toggle-${op.id}`}
                >
                  {isExpanded
                    ? <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    : <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                  <span className="font-medium text-sm">OP{op.operationNumber} — {op.operationName}</span>
                  {op.machineType && <span className="text-xs text-muted-foreground">({op.machineType})</span>}
                  <div className="ml-auto flex items-center gap-1.5">
                    {hasWI
                      ? <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">{op.workInstructionSteps!.length} steps</Badge>
                      : <Badge variant="outline" className="text-xs text-amber-600">No WI</Badge>}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-3 space-y-2.5 border-t border-border/60">
                    {(op.processCharacteristics?.length || 0) > 0 && (
                      <div className="mt-2 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 px-3 py-2">
                        <div className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1.5">
                          <Gauge className="h-3.5 w-3.5 inline mr-1.5" />Process Parameters
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {op.processCharacteristics!.map((pc, i) => (
                            <span key={i} className="text-xs text-blue-700 dark:text-blue-400">
                              {pc.parameterName}: <strong>{pc.target || "—"}</strong>
                              {pc.unit ? ` ${pc.unit}` : ""}
                              {(pc.min || pc.max) ? ` (${pc.min || "—"}–${pc.max || "—"})` : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hasWI ? (
                      <ol className="space-y-1.5 mt-2">
                        {op.workInstructionSteps!.map((step, i) => (
                          <li key={i} className="flex gap-2.5">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{step.stepNumber}</span>
                            <div className="min-w-0">
                              <p className="text-sm">{step.instruction}</p>
                              {step.criticalNote && (
                                <p className={`text-xs mt-0.5 px-2 py-0.5 rounded border ${WARN_COLORS[step.warningLevel || "INFO"]}`}>
                                  {step.criticalNote}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-muted-foreground italic pt-1">
                        Work instructions not yet defined — contact Engineering.
                      </p>
                    )}

                    {op.inProcessInspection && (
                      <div className="rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-3 py-2 text-xs text-green-800 dark:text-green-300">
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5" />
                        In-process inspection required.
                        {op.inspectionNotes && ` ${op.inspectionNotes}`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function WIProcessParamsPanel({
  productId,
  stageType,
  jobCardNumber,
}: {
  productId?: string | null;
  stageType?: string | null;
  jobCardNumber?: string;
}) {
  const [wiOpen, setWiOpen] = useState(false);

  const { data: ops = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/apqp/my-wi", stageType],
    queryFn: async () => {
      if (!stageType) return [];
      const res = await fetch(`/api/apqp/my-wi?department=${stageType}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!stageType,
    staleTime: 60_000,
  });

  const productOps = productId
    ? ops.filter((o: any) => o.product_id === productId)
    : ops;

  const processParams = productOps.flatMap((o: any) => {
    const chars = o.process_characteristics || o.processCharacteristics;
    return Array.isArray(chars) ? chars.map((c: any) => ({ ...c, opName: o.operation_name, opNumber: o.operation_number })) : [];
  });

  const stagesForSheet: StageWithOps[] = [];
  const seenStages = new Map<string, StageWithOps>();

  for (const op of productOps) {
    const sType = op.stage_type || stageType || "";
    if (!seenStages.has(sType)) {
      const s: StageWithOps = {
        id: sType,
        stageType: sType,
        processNumber: op.process_number,
        ppeRequired: op.stage_ppe || op.ppeRequired || [],
        safetyNotes: op.safety_notes,
        ops: [],
      };
      seenStages.set(sType, s);
      stagesForSheet.push(s);
    }
    seenStages.get(sType)!.ops.push({
      id: op.id,
      operationName: op.operation_name,
      operationNumber: op.operation_number,
      machineType: op.machine_type,
      processCharacteristics: op.process_characteristics || op.processCharacteristics,
      workInstructionSteps: op.work_instruction_steps || op.workInstructionSteps,
      ppeRequired: op.ppe_required || op.ppeRequired,
      inProcessInspection: op.in_process_inspection,
      inspectionNotes: op.inspection_notes,
    });
  }

  const hasContent = stagesForSheet.length > 0;

  return (
    <>
      <div className="flex items-center justify-between rounded-md border border-border bg-muted/20 px-3 py-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Work Instructions</span>
          {isLoading && <span className="text-xs text-muted-foreground">Loading…</span>}
          {!isLoading && !hasContent && (
            <Badge variant="outline" className="text-xs text-muted-foreground">Not defined</Badge>
          )}
          {!isLoading && hasContent && (
            <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
              {productOps.length} op{productOps.length !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          data-testid="btn-view-wi"
          onClick={() => setWiOpen(true)}
        >
          <BookOpen className="h-3.5 w-3.5 mr-1.5" />
          View WI
        </Button>
      </div>

      {processParams.length > 0 && (
        <div className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 px-3 py-2 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">Process Parameters to Verify</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {processParams.map((pc: any, i: number) => (
              <div key={i} className="text-xs text-blue-700 dark:text-blue-400">
                <span className="font-medium">{pc.parameterName}</span>
                <span className="ml-1 text-blue-600/70 dark:text-blue-500">
                  Target: {pc.target || "—"}{pc.unit ? ` ${pc.unit}` : ""}
                  {(pc.min || pc.max) ? ` (${pc.min || "—"}–${pc.max || "—"})` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Sheet open={wiOpen} onOpenChange={setWiOpen}>
        <SheetContent className="overflow-y-auto w-full max-w-lg" data-testid="sheet-wi">
          <SheetHeader className="mb-4">
            <SheetTitle>
              Work Instructions
              {jobCardNumber && <span className="text-muted-foreground font-normal ml-2">— {jobCardNumber}</span>}
            </SheetTitle>
          </SheetHeader>
          {!hasContent ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
              <XCircle className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No work instructions defined for this stage yet.</p>
              <p className="text-xs text-muted-foreground/70">Contact Engineering to have work instructions set up.</p>
            </div>
          ) : (
            <WISheetContent stages={stagesForSheet} />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
