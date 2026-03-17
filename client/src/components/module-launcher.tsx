import { useLocation } from "wouter";
import {
  TrendingUp, Factory, Warehouse, ShoppingCart, ClipboardCheck,
  Wrench, Wallet, Shield, Package, Settings, Users, X, type LucideIcon,
} from "lucide-react";
import { usePermissions } from "@/hooks/use-permissions";

export interface ModuleDef {
  key: string;
  label: string;
  color: string;
  icon: LucideIcon;
  route: string;
  groupKeys: string[];
}

export const ALL_MODULES: ModuleDef[] = [
  { key: "sales-crm",   label: "Sales & CRM",   color: "#2558d4", icon: TrendingUp,    route: "/enquiries",           groupKeys: ["sales-crm"] },
  { key: "production",  label: "Manufacturing",  color: "#e07830", icon: Factory,       route: "/work-orders",         groupKeys: ["production", "shop-floor"] },
  { key: "warehouse",   label: "Warehouse",      color: "#2c9e6a", icon: Warehouse,     route: "/wms",                 groupKeys: ["warehouse"] },
  { key: "procurement", label: "Procurement",    color: "#b07820", icon: ShoppingCart,  route: "/purchase-orders",     groupKeys: ["procurement"] },
  { key: "quality",     label: "Quality",        color: "#0891b2", icon: ClipboardCheck,route: "/inspections",         groupKeys: ["quality"] },
  { key: "maintenance", label: "Maintenance",    color: "#d44040", icon: Wrench,        route: "/equipment",           groupKeys: ["maintenance"] },
  { key: "finance",     label: "Finance",        color: "#7c3aed", icon: Wallet,        route: "/chart-of-accounts",   groupKeys: ["finance"] },
  { key: "ehs",         label: "EHS",            color: "#059669", icon: Shield,        route: "/ehs/incidents",       groupKeys: ["ehs"] },
  { key: "master",      label: "Master Data",    color: "#6b7280", icon: Package,       route: "/products",            groupKeys: ["master"] },
  { key: "hrms",        label: "HR & People",    color: "#db2777", icon: Users,         route: "/employees",           groupKeys: ["hrms"] },
  { key: "admin",       label: "Administration", color: "#374151", icon: Settings,      route: "/analytics",           groupKeys: ["admin"] },
];

export function detectModule(path: string): string {
  if (path === "/" || path.startsWith("/kpi") || path.startsWith("/daily-progress") || path.startsWith("/action-board") || path.startsWith("/analytics") || path.startsWith("/integration-hub") || path.startsWith("/user-management") || path.startsWith("/portal-users") || path.startsWith("/legacy") || path.startsWith("/migration")) return "admin";
  if (path.startsWith("/wms")) return "warehouse";
  if (path.startsWith("/mes") || path.startsWith("/work-orders") || path.startsWith("/job-cards") || path.startsWith("/work-order-board") || path.startsWith("/planning") || path.startsWith("/aps") || path.startsWith("/mrp")) return "production";
  if (path.startsWith("/scm") || path.startsWith("/purchase") || path.startsWith("/rfq")) return "procurement";
  if (path.startsWith("/enquiries") || path.startsWith("/quotations") || path.startsWith("/sales-orders") || path.startsWith("/dispatches") || path.startsWith("/invoices") || path.startsWith("/crm") || path.startsWith("/customer-complaints") || path.startsWith("/pending-orders") || path.startsWith("/po-booking")) return "sales-crm";
  if (path.startsWith("/inspections") || path.startsWith("/ncr") || path.startsWith("/test-certificates")) return "quality";
  if (path.startsWith("/cmms") || path.startsWith("/equipment") || path.startsWith("/die-management") || path.startsWith("/toolroom") || path.startsWith("/dies")) return "maintenance";
  if (path.startsWith("/chart-of-accounts") || path.startsWith("/journal") || path.startsWith("/payables") || path.startsWith("/receivables") || path.startsWith("/payments") || path.startsWith("/gst") || path.startsWith("/cost") || path.startsWith("/costing")) return "finance";
  if (path.startsWith("/ehs")) return "ehs";
  if (path.startsWith("/employees") || path.startsWith("/hr")) return "hrms";
  if (path.startsWith("/products") || path.startsWith("/parties") || path.startsWith("/grades")) return "master";
  if (path.startsWith("/engineering")) return "production";
  return "admin";
}

interface ModuleLauncherProps {
  open: boolean;
  onClose: () => void;
  isExpanded: boolean;
}

export function ModuleLauncher({ open, onClose, isExpanded }: ModuleLauncherProps) {
  const [location, setLocation] = useLocation();
  const { visibleGroups } = usePermissions();
  const activeModule = detectModule(location);

  const availableGroupKeys = new Set(visibleGroups.map((g) => g.key));
  const visibleModules = ALL_MODULES.filter((m) =>
    m.groupKeys.some((k) => availableGroupKeys.has(k))
  );

  function handleModuleClick(mod: ModuleDef) {
    setLocation(mod.route);
    onClose();
  }

  if (!open) return null;

  const panelLeft = isExpanded ? 220 : 52;

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 500 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,10,9,.4)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: panelLeft + 4,
          width: 348,
          background: "var(--bg-raised, hsl(var(--card)))",
          border: "1px solid hsl(var(--border))",
          borderRadius: 16,
          boxShadow: "var(--sh3)",
          overflow: "hidden",
          zIndex: 501,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "13px 15px 10px",
            borderBottom: "1px solid hsl(var(--border))",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: "hsl(var(--muted-foreground))",
              letterSpacing: "0.03em",
            }}
          >
            Switch Module
          </span>
          <button
            onClick={onClose}
            style={{
              width: 22,
              height: 22,
              borderRadius: 5,
              border: "1px solid hsl(var(--border))",
              background: "hsl(var(--muted))",
              color: "hsl(var(--muted-foreground))",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={9} />
          </button>
        </div>

        {/* Module grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 2,
            padding: 10,
          }}
        >
          {visibleModules.map((mod) => {
            const Icon = mod.icon;
            const isCurrent = activeModule === mod.key;
            return (
              <button
                key={mod.key}
                onClick={() => handleModuleClick(mod)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                  padding: "14px 8px",
                  borderRadius: 10,
                  cursor: "pointer",
                  background: isCurrent ? "hsl(var(--muted))" : "transparent",
                  border: "none",
                  transition: "background 0.12s",
                }}
                onMouseEnter={(e) => {
                  if (!isCurrent) (e.currentTarget as HTMLElement).style.background = "hsl(var(--muted))";
                }}
                onMouseLeave={(e) => {
                  if (!isCurrent) (e.currentTarget as HTMLElement).style.background = "transparent";
                }}
                data-testid={`module-tile-${mod.key}`}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 11,
                    background: `${mod.color}1a`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    flexShrink: 0,
                    border: isCurrent ? `2px solid ${mod.color}` : "2px solid transparent",
                  }}
                >
                  <Icon size={19} style={{ color: mod.color }} />
                </div>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: isCurrent ? 600 : 500,
                    color: isCurrent ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
                    textAlign: "center",
                    lineHeight: 1.3,
                  }}
                >
                  {mod.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: "1px solid hsl(var(--border))",
            padding: "8px 14px",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              color: "hsl(var(--muted-foreground))",
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            Quick nav
          </span>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {[{ label: "Dashboard", route: "/" }, { label: "Work Orders", route: "/work-orders" }, { label: "Enquiries", route: "/enquiries" }].map((item) => (
              <button
                key={item.route}
                onClick={() => { setLocation(item.route); onClose(); }}
                style={{
                  fontSize: 11.5,
                  color: "hsl(var(--muted-foreground))",
                  background: "hsl(var(--muted))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 5,
                  padding: "3px 8px",
                  cursor: "pointer",
                  transition: "all 0.1s",
                }}
                data-testid={`quick-nav-${item.route.replace(/\//g, "-").slice(1) || "dashboard"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
