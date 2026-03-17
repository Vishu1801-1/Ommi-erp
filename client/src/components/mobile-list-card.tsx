import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MetaItem {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
}

interface MobileListCardProps {
  title: string;
  subtitle?: string;
  badge?: {
    label: string;
    className?: string;
  };
  meta?: MetaItem[];
  onTap?: () => void;
  className?: string;
  showChevron?: boolean;
}

export function MobileListCard({
  title,
  subtitle,
  badge,
  meta,
  onTap,
  className,
  showChevron = true,
}: MobileListCardProps) {
  return (
    <div
      onClick={onTap}
      className={cn(
        "flex items-center gap-3 px-4 py-3 bg-card border-b border-border/50 last:border-b-0 active-scale",
        onTap && "cursor-pointer",
        className
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[15px] font-medium text-foreground truncate">{title}</span>
          {badge && (
            <Badge
              className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0", badge.className)}
              variant="outline"
            >
              {badge.label}
            </Badge>
          )}
        </div>
        {subtitle && (
          <p className="text-[13px] text-muted-foreground mt-0.5 truncate">{subtitle}</p>
        )}
        {meta && meta.length > 0 && (
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
            {meta.map((m, i) => {
              const Icon = m.icon;
              return (
                <span key={i} className="flex items-center gap-1 text-[12px] text-muted-foreground">
                  {Icon && <Icon className="h-3 w-3" />}
                  {m.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
      {showChevron && onTap && (
        <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
      )}
    </div>
  );
}

interface MobileListSectionProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileListSection({ children, className }: MobileListSectionProps) {
  return (
    <div className={cn("rounded-xl border border-border/50 overflow-hidden bg-card mx-4 mb-4", className)}>
      {children}
    </div>
  );
}
