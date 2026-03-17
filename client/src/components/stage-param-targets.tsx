import { Badge } from "@/components/ui/badge";
import { ClipboardList } from "lucide-react";

interface StageParam {
  parameterName?: string;
  name?: string;
  target?: string | number;
  min?: string | number;
  max?: string | number;
  unit?: string;
}

type StageParamValue = string | number | { target?: string | number; value?: string | number; min?: string | number; max?: string | number; unit?: string };
type StageParamRecord = Record<string, StageParamValue | null | undefined>;

interface StageParamTargetsProps {
  stageParameters?: StageParamRecord | StageParam[] | null;
  label?: string;
}

function normalizeParams(params: StageParamRecord | StageParam[] | null | undefined): StageParam[] {
  if (!params) return [];
  if (Array.isArray(params)) return params;
  if (typeof params === "object") {
    const knownKeys = ["targetTemperature", "targetTemp", "heatingTime", "soakTime", "forgingTemp",
      "standardNetWeightKg", "billetWeight", "cycleTimeSeconds", "setupTimeMinutes",
      "immersionTime", "bathTemperature", "concentration", "blastDuration", "coveragePercent",
      "almenIntensity", "speed", "pressure", "dftTarget"];
    const result: StageParam[] = [];
    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === undefined) continue;
      if (typeof value === "object" && !Array.isArray(value)) {
        result.push({
          parameterName: key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase()).trim(),
          target: value.target ?? value.value ?? undefined,
          min: value.min ?? undefined,
          max: value.max ?? undefined,
          unit: value.unit ?? undefined,
        });
      } else if (knownKeys.includes(key) || typeof value === "number" || (typeof value === "string" && !isNaN(Number(value)))) {
        result.push({
          parameterName: key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase()).trim(),
          target: String(value),
        });
      }
    }
    return result;
  }
  return [];
}

export function StageParamTargets({ stageParameters, label = "Process Plan" }: StageParamTargetsProps) {
  const params = normalizeParams(stageParameters);
  if (params.length === 0) return null;

  return (
    <div className="rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-900/20 px-3 py-2.5 space-y-2" data-testid="stage-param-targets">
      <div className="flex items-center gap-1.5">
        <ClipboardList className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <span className="text-sm font-semibold text-blue-800 dark:text-blue-300">{label}</span>
        <Badge variant="outline" className="text-[10px] ml-auto border-blue-300 text-blue-600 dark:border-blue-700 dark:text-blue-400">
          READ-ONLY
        </Badge>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5">
        {params.map((p, i) => (
          <div key={i} className="text-xs text-blue-700 dark:text-blue-400">
            <span className="font-medium">{p.parameterName || p.name}</span>
            <span className="ml-1.5">
              {p.target !== undefined && p.target !== null ? (
                <span className="font-bold">{String(p.target)}</span>
              ) : (
                <span className="text-blue-400">—</span>
              )}
              {p.unit ? ` ${p.unit}` : ""}
            </span>
            {(p.min !== undefined || p.max !== undefined) && (
              <span className="text-blue-500/70 dark:text-blue-500 ml-1">
                ({p.min ?? "—"} – {p.max ?? "—"})
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
