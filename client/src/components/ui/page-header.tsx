import { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, badge, action }: PageHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1
            className="font-display text-[30px] italic leading-tight text-foreground"
            data-testid="page-header-title"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13px] text-muted-foreground mt-1" data-testid="page-header-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        {(badge || action) && (
          <div className="flex items-center gap-2 flex-wrap">
            {badge && <Badge variant="secondary">{badge}</Badge>}
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="mb-6 animate-pulse">
      <div className="h-9 bg-muted rounded w-64 mb-2" />
      <div className="h-4 bg-muted rounded w-96" />
    </div>
  );
}
