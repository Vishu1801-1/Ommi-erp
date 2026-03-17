import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  testId?: string;
  barPercent?: number;
}

export function KPICard({ title, value, trend, subtitle, testId, barPercent }: KPICardProps) {
  const bar = typeof barPercent === "number" ? Math.max(0, Math.min(100, barPercent)) : null;

  return (
    <Card className="relative p-5 hover-elevate flex flex-col gap-0 overflow-hidden" data-testid={testId}>
      <p
        style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          color: "var(--sb-ink3)",
          marginBottom: 6,
        }}
      >
        {title}
      </p>

      <p
        style={{
          fontFamily: '"Instrument Serif", "Georgia", serif',
          fontSize: 28,
          fontWeight: 400,
          lineHeight: 1.15,
          color: "hsl(var(--foreground))",
          marginBottom: 4,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
        data-testid={`${testId}-value`}
      >
        {value}
      </p>

      {subtitle && (
        <p
          style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", marginBottom: 4 }}
        >
          {subtitle}
        </p>
      )}

      {trend && (
        <div className="flex items-center gap-1 mt-1">
          {trend.isPositive ? (
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500 flex-shrink-0" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-destructive flex-shrink-0" />
          )}
          <span
            style={{ fontSize: 11.5 }}
            className={`font-medium ${trend.isPositive ? "text-emerald-600 dark:text-emerald-500" : "text-destructive"}`}
          >
            {trend.value > 0 ? "+" : ""}
            {trend.value}%
          </span>
        </div>
      )}

      {bar !== null && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 3,
            background: "hsl(var(--border) / 0.5)",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${bar}%`,
              background: "var(--accent)",
              borderRadius: "0 2px 2px 0",
              transition: "width 0.4s ease",
            }}
          />
        </div>
      )}
    </Card>
  );
}
