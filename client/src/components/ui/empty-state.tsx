import { useState } from "react";
import { Clock, AlertCircle, Search, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

/* ─── EmptyState ─────────────────────────────────────────────────────────── */
interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
  secondaryLabel,
  secondaryHref,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-muted-foreground" />
        </div>
      )}
      <h2 className="text-[15px] font-semibold text-foreground mb-1">{title}</h2>
      {description && (
        <p className="text-[13px] text-muted-foreground max-w-[280px] leading-relaxed mb-5">
          {description}
        </p>
      )}
      {(ctaLabel || onCtaClick) && (
        <div className="flex flex-col items-center gap-2">
          {ctaHref ? (
            <Link href={ctaHref}>
              <Button size="sm" data-testid="btn-empty-state-cta">{ctaLabel}</Button>
            </Link>
          ) : onCtaClick ? (
            <Button size="sm" onClick={onCtaClick} data-testid="btn-empty-state-cta">
              {ctaLabel}
            </Button>
          ) : null}
          {secondaryLabel && secondaryHref && (
            <Link href={secondaryHref}>
              <span className="text-[12px] text-muted-foreground underline underline-offset-2 cursor-pointer hover:text-foreground transition-colors">
                {secondaryLabel}
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── UpstreamEmptyState ─────────────────────────────────────────────────── */
interface UpstreamEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  upstreamLabel: string;
  upstreamHref: string;
  upstreamCount?: number;
  description?: string;
  className?: string;
}

export function UpstreamEmptyState({
  icon: Icon,
  title,
  upstreamLabel,
  upstreamHref,
  upstreamCount,
  description,
  className = "",
}: UpstreamEmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-muted-foreground" />
        </div>
      )}
      <h2 className="text-[15px] font-semibold text-foreground mb-1">{title}</h2>
      <p className="text-[13px] text-muted-foreground max-w-[280px] leading-relaxed mb-5">
        {description ||
          (upstreamCount !== undefined
            ? `${upstreamCount} ${upstreamLabel} available upstream.`
            : `Create records in ${upstreamLabel} first.`)}
      </p>
      <Link href={upstreamHref}>
        <Button size="sm" data-testid="btn-upstream-cta">
          Go to {upstreamLabel}
        </Button>
      </Link>
    </div>
  );
}

/* ─── ComingSoonState ────────────────────────────────────────────────────── */
interface ComingSoonStateProps {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  linkHref?: string;
  linkLabel?: string;
}

export function ComingSoonState({
  title,
  description,
  backHref,
  backLabel = "Go back",
  linkHref,
  linkLabel,
}: ComingSoonStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 mx-4 my-6">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[11px] font-semibold px-2.5 py-1 mb-4 border border-amber-200 dark:border-amber-800">
        <Clock className="w-3 h-3" />
        Coming soon
      </span>
      <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center mb-4">
        <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
      </div>
      <h2 className="text-[17px] font-semibold text-foreground mb-2">{title}</h2>
      {description && (
        <p className="text-[13px] text-muted-foreground max-w-[320px] leading-relaxed mb-5">
          {description}
        </p>
      )}
      <div className="flex flex-col items-center gap-2">
        {linkHref && linkLabel && (
          <Link href={linkHref}>
            <Button variant="outline" size="sm" data-testid="btn-coming-soon-link">
              {linkLabel}
            </Button>
          </Link>
        )}
        {backHref && (
          <Link href={backHref}>
            <span className="text-[12px] text-muted-foreground underline underline-offset-2 cursor-pointer hover:text-foreground transition-colors">
              {backLabel}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

/* ─── BrokenRouteState ───────────────────────────────────────────────────── */
interface BrokenRouteStateProps {
  title?: string;
  error?: string | Error;
  onRetry?: () => void;
}

export function BrokenRouteState({
  title = "Something went wrong",
  error,
  onRetry,
}: BrokenRouteStateProps) {
  const [showDetails, setShowDetails] = useState(false);
  const isDev = import.meta.env.DEV;
  const errorMsg = error instanceof Error ? error.message : error;

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mb-4">
        <AlertCircle className="w-5 h-5 text-red-500" />
      </div>
      <h2 className="text-[15px] font-semibold text-foreground mb-1">{title}</h2>
      <p className="text-[13px] text-muted-foreground max-w-[280px] leading-relaxed mb-5">
        This page ran into a problem. Your data is safe — try refreshing or contact support.
      </p>
      <div className="flex flex-col items-center gap-2">
        {onRetry && (
          <Button size="sm" onClick={onRetry} data-testid="btn-broken-retry">
            Try again
          </Button>
        )}
        {!onRetry && (
          <Button size="sm" onClick={() => window.location.reload()} data-testid="btn-broken-reload">
            Reload page
          </Button>
        )}
        {isDev && errorMsg && (
          <button
            onClick={() => setShowDetails((v) => !v)}
            className="text-[11px] text-muted-foreground underline underline-offset-2 mt-1"
          >
            {showDetails ? "Hide" : "Show"} error details
          </button>
        )}
      </div>
      {isDev && showDetails && errorMsg && (
        <pre className="mt-4 text-left text-[11px] bg-muted rounded-md p-3 max-w-lg overflow-x-auto text-red-600 dark:text-red-400">
          {errorMsg}
        </pre>
      )}
    </div>
  );
}

/* ─── ZeroResultState ────────────────────────────────────────────────────── */
interface ZeroResultStateProps {
  query?: string;
  onClear?: () => void;
  label?: string;
}

export function ZeroResultState({ query, onClear, label }: ZeroResultStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center mb-3">
        <Search className="w-4 h-4 text-muted-foreground" />
      </div>
      <h2 className="text-[14px] font-semibold text-foreground mb-1">
        {query ? `No results for "${query}"` : (label || "No results")}
      </h2>
      <p className="text-[12px] text-muted-foreground mb-4">
        Try adjusting your search or filters.
      </p>
      {onClear && (
        <Button variant="outline" size="sm" onClick={onClear} data-testid="btn-zero-clear">
          Clear filters
        </Button>
      )}
    </div>
  );
}

/* ─── SampleDataBanner ───────────────────────────────────────────────────── */
interface SampleDataBannerProps {
  message: string;
  linkLabel?: string;
  linkHref?: string;
  onDismiss?: () => void;
  className?: string;
}

export function SampleDataBanner({
  message,
  linkLabel,
  linkHref,
  onDismiss,
  className = "",
}: SampleDataBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  function handleDismiss() {
    setDismissed(true);
    onDismiss?.();
  }

  return (
    <div
      className={`flex items-start gap-3 rounded-md px-4 py-3 mb-4 border-l-[3px] ${className}`}
      style={{
        background: "#fef8e8",
        borderLeftColor: "#c4600a",
      }}
      data-testid="banner-sample-data"
    >
      <TriangleAlert className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#c4600a" }} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-amber-900 leading-snug">
          {message}
          {linkLabel && linkHref && (
            <>
              {" "}
              <Link href={linkHref}>
                <span className="font-medium underline underline-offset-2 cursor-pointer">
                  {linkLabel}
                </span>
              </Link>
            </>
          )}
        </p>
      </div>
      {onDismiss !== undefined && (
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 text-amber-600 hover:text-amber-800 transition-colors"
          data-testid="btn-sample-banner-dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
