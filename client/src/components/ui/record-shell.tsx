import type { ReactNode } from "react";
import type { RecordShellStage, RecordTimelineEntry, TraceabilityReference } from "@shared/platform-contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface RecordShellProps {
  children: ReactNode;
  className?: string;
}

interface RecordHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  badges?: ReactNode;
  actions?: ReactNode;
  workflow?: RecordShellStage[];
}

interface StatusRailItem {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

interface RecordStatusRailProps {
  items: StatusRailItem[];
  className?: string;
}

interface RecordTimelineProps {
  items: RecordTimelineEntry[];
  className?: string;
}

interface RecordTraceabilityPanelProps {
  title?: string;
  items: TraceabilityReference[];
  className?: string;
}

interface RecordExceptionBannerProps {
  title?: string;
  message: string;
  tone?: "warning" | "danger";
  action?: ReactNode;
  className?: string;
}

function toneClasses(tone: StatusRailItem["tone"]) {
  switch (tone) {
    case "success":
      return "border-emerald-200/80 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "warning":
      return "border-amber-200/80 bg-amber-50/80 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300";
    case "danger":
      return "border-rose-200/80 bg-rose-50/80 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300";
    default:
      return "border-border/70 bg-background/70 text-foreground";
  }
}

export function RecordShell({ children, className }: RecordShellProps) {
  return <div className={cn("space-y-4", className)}>{children}</div>;
}

export function RecordHero({ eyebrow, title, subtitle, badges, actions, workflow }: RecordHeroProps) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-border/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(255,247,237,0.92)_34%,rgba(240,253,244,0.88))] shadow-[0_20px_80px_-36px_rgba(15,23,42,0.45)] dark:bg-[linear-gradient(135deg,rgba(17,24,39,0.94),rgba(64,35,13,0.88)_34%,rgba(8,46,31,0.84))]">
      <div className="space-y-6 p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            {eyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary/80">{eyebrow}</p>
            ) : null}
            <div className="space-y-1">
              <h1 className="font-display text-3xl italic leading-tight text-foreground">{title}</h1>
              {subtitle ? <p className="max-w-3xl text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>
            {badges ? <div className="flex flex-wrap items-center gap-2">{badges}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {workflow && workflow.length > 0 ? <WorkflowStageLine stages={workflow} /> : null}
      </div>
    </section>
  );
}

export function WorkflowStageLine({ stages }: { stages: RecordShellStage[] }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-background/55 p-4 backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-3">
        {stages.map((stage, index) => (
          <div key={stage.key} className="flex min-w-[124px] flex-1 items-center gap-3">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold",
                stage.status === "complete" && "border-emerald-400 bg-emerald-500 text-white",
                stage.status === "active" && "border-primary bg-primary text-primary-foreground",
                stage.status === "blocked" && "border-rose-400 bg-rose-500 text-white",
                stage.status === "pending" && "border-border bg-background text-muted-foreground",
              )}
            >
              {index + 1}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{stage.label}</p>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{stage.status}</p>
            </div>
            {index < stages.length - 1 ? (
              <div className="hidden h-px flex-1 bg-border/70 md:block" />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecordStatusRail({ items, className }: RecordStatusRailProps) {
  return (
    <div className={cn("grid gap-3 md:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map((item) => (
        <Card key={item.label} className={cn("border transition-colors", toneClasses(item.tone))}>
          <CardContent className="space-y-2 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{item.label}</p>
            <p className="text-xl font-semibold text-foreground">{item.value}</p>
            {item.hint ? <p className="text-xs text-muted-foreground">{item.hint}</p> : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function RecordTimeline({ items, className }: RecordTimelineProps) {
  return (
    <Card className={cn("border-border/70", className)}>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Timeline</p>
            <h2 className="text-lg font-semibold text-foreground">Lifecycle</h2>
          </div>
          <Badge variant="secondary">{items.length} events</Badge>
        </div>
        <Separator />
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item.label}-${index}`} className="flex items-start gap-3">
              <div
                className={cn(
                  "mt-1 h-3 w-3 rounded-full border",
                  item.tone === "success" && "border-emerald-500 bg-emerald-500",
                  item.tone === "warning" && "border-amber-500 bg-amber-500",
                  item.tone === "danger" && "border-rose-500 bg-rose-500",
                  !item.tone || item.tone === "default" ? "border-primary bg-primary" : "",
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  {item.timestamp ? <span className="text-xs text-muted-foreground">{item.timestamp}</span> : null}
                </div>
                {item.value ? <p className="text-sm text-muted-foreground">{item.value}</p> : null}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function RecordTraceabilityPanel({ title = "Traceability", items, className }: RecordTraceabilityPanelProps) {
  return (
    <Card className={cn("border-border/70", className)}>
      <CardContent className="space-y-4 p-5">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Traceability</p>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        </div>
        <Separator />
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <Badge
              key={`${item.label}-${item.value}`}
              variant="outline"
              className={cn(
                "rounded-full border px-3 py-1 text-xs",
                item.tone === "success" && "border-emerald-300/80 bg-emerald-50/80 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300",
                item.tone === "warning" && "border-amber-300/80 bg-amber-50/80 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
              )}
            >
              <span className="font-semibold">{item.label}:</span>&nbsp;{item.value}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function RecordExceptionBanner({
  title = "Exception",
  message,
  tone = "warning",
  action,
  className,
}: RecordExceptionBannerProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3",
        tone === "warning" && "border-amber-300/80 bg-amber-50/90 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200",
        tone === "danger" && "border-rose-300/80 bg-rose-50/90 text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-200",
        className,
      )}
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em]">{title}</p>
        <p className="text-sm">{message}</p>
      </div>
      {action ? action : <Button variant="outline" size="sm">Review blockers</Button>}
    </div>
  );
}
