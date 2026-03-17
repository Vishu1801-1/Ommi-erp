import { useEffect, CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Factory, Warehouse, ClipboardCheck,
  Wallet, Shield, ChevronRight, Boxes, Users, Hammer, MessageCircle,
  FileSpreadsheet, FileText, Truck, Receipt, ListChecks, Brain, Cpu,
  ShoppingCart, Wrench, Settings, Calculator, BookOpen, TrendingUp,
  BarChart3, Target, ClipboardList, UserCog, Network, Layers, Activity,
  HardHat, FlaskConical, Ruler, Play, Calendar, FileSearch, Globe2,
  BadgeCheck, Handshake, ListOrdered, Recycle, Scale, PackageSearch,
  ArrowRightFromLine, PackageCheck, ArrowLeftRight, ClipboardEdit, Pin, PinOff,
  type LucideIcon,
} from "lucide-react";
import { usePermissions } from "@/hooks/use-permissions";
import { usePendingWork, getPendingCountForModule } from "@/components/pending-work-badge";
import { useAuth } from "@/hooks/use-auth";
import { formatRole } from "@shared/permissions";
import { detectModule, ALL_MODULES } from "@/components/module-launcher";

/* ── Icon registry ─────────────────────────────────────────────────────── */
const ITEM_ICONS: Record<string, LucideIcon> = {
  "/": LayoutDashboard,
  "/products": Boxes,
  "/parties": Users,
  "/grades": FlaskConical,
  "/equipment": Cpu,
  "/dies": Hammer,
  "/pending-orders": ListChecks,
  "/enquiries": MessageCircle,
  "/quotations": FileSpreadsheet,
  "/po-booking": ClipboardCheck,
  "/sales-orders": FileText,
  "/dispatches": Truck,
  "/invoices": Receipt,
  "/work-orders": Factory,
  "/job-cards": FileText,
  "/mes": Factory,
  "/work-order-board": LayoutDashboard,
  "/daily-progress": ListChecks,
  "/aps": Brain,
  "/mrp": Package,
  "/planning": Calendar,
  "/wms": LayoutDashboard,
  "/wms/rm-stock": Layers,
  "/wms/heat-numbers": Activity,
  "/wms/goods-receipt": Boxes,
  "/wms/warehouses": Warehouse,
  "/wms/inventory": Package,
  "/wms/scrap-sales": Recycle,
  "/wms/weight-reconciliation": Scale,
  "/wms/by-products": PackageSearch,
  "/wms/production-issue": ArrowRightFromLine,
  "/wms/fg-receipt": PackageCheck,
  "/wms/stock-transfer": ArrowLeftRight,
  "/wms/stock-adjustment": ClipboardEdit,
  "/wms/stock-ledger": BookOpen,
  "/wms/stock-take": ClipboardList,
  "/purchase-orders": ShoppingCart,
  "/purchase-requisitions": FileText,
  "/scm/rfq": FileSearch,
  "/scm/supplier-invoices": Receipt,
  "/scm/purchase-returns": Truck,
  "/scm/job-work-orders": Handshake,
  "/scm/rate-contracts": ListOrdered,
  "/scm/avl": BadgeCheck,
  "/scm/import-procurement": Globe2,
  "/scm/compliance": Shield,
  "/inspections": ClipboardCheck,
  "/ncr": FileText,
  "/test-certificates": FileText,
  "/customer-complaints": MessageCircle,
  "/cmms/maintenance-orders": Wrench,
  "/cmms/spare-parts": Package,
  "/cmms/shift-handover": ClipboardList,
  "/cmms/meter-readings": Activity,
  "/cmms/pm-checklists": ClipboardCheck,
  "/cmms/calibration": Ruler,
  "/cmms/compliance": Shield,
  "/cmms/permits": HardHat,
  "/cmms/lubrication": Activity,
  "/cmms/vendor-amc": FileText,
  "/cmms/warranty-claims": FileText,
  "/cmms/die-mounting": Hammer,
  "/cmms/equipment-transfers": Truck,
  "/cmms/shutdown-planning": Calendar,
  "/cmms/condition-monitoring": Activity,
  "/cmms/predictive-rules": Brain,
  "/cmms/calendar": Calendar,
  "/cmms/comparison": BarChart3,
  "/cmms/dashboard": BarChart3,
  "/toolroom/repairs": Hammer,
  "/toolroom/movements": ArrowLeftRight,
  "/chart-of-accounts": BookOpen,
  "/journal-entries": FileSpreadsheet,
  "/payables": TrendingUp,
  "/receivables": TrendingUp,
  "/payments": Wallet,
  "/gst-returns": FileText,
  "/settings/costing-rates": Calculator,
  "/costing/price-card": Calculator,
  "/cost-variance": BarChart3,
  "/ehs/incidents": Shield,
  "/ehs/training": HardHat,
  "/ehs/training-records": ListChecks,
  "/employees": Users,
  "/hr/departments": Layers,
  "/hr/designations": Target,
  "/user-management": UserCog,
  "/portal-users": Users,
  "/analytics": BarChart3,
  "/kpi-dashboard": Target,
  "/action-board": ClipboardList,
  "/kpi-assignments": Target,
  "/integration-hub": Network,
  "/legacy-import": FileText,
  "/migration-report": FileText,
  "/crm": BarChart3,
  "/crm/dashboard": BarChart3,
  "/crm/pipeline": TrendingUp,
  "/crm/leads": Users,
  "/crm/activities": Activity,
  "/crm/win-loss": BarChart3,
  "/crm/forecast": Target,
  "/mes/production-head": LayoutDashboard,
  "/mes/cutting": Factory,
  "/mes/forging": Hammer,
  "/mes/heat-treatment": Activity,
  "/mes/shot-blasting": Activity,
  "/mes/fettling": Wrench,
  "/mes/punching": Cpu,
  "/mes/surface-finishing": Layers,
  "/mes/machine-shop": Settings,
  "/mes/packing": Package,
  "/mes/routing": ListOrdered,
  "/mes/lines": ListChecks,
  "/die-management": Hammer,
  "/engineering/process-workspace": ClipboardList,
  "/shift-handover": ClipboardList,
  "/ui": Settings,
};

const MODULE_TO_GROUPS: Record<string, string[]> = {
  "sales-crm":   ["sales-crm"],
  "production":  ["production", "shop-floor"],
  "warehouse":   ["warehouse"],
  "procurement": ["procurement"],
  "quality":     ["quality"],
  "maintenance": ["maintenance"],
  "finance":     ["finance"],
  "ehs":         ["ehs"],
  "master":      ["master"],
  "hrms":        ["hrms"],
  "admin":       ["admin"],
};

function getInitials(username: string): string {
  const parts = username.trim().split(/[\s_]+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

/* ── NavItem ───────────────────────────────────────────────────────────── */
interface NavItemProps {
  href: string;
  icon?: LucideIcon;
  label: string;
  isActive: boolean;
  isExpanded: boolean;
  badgeCount?: number;
  badgeColor?: string;
}

function NavItem({ href, icon: Icon, label, isActive, isExpanded, badgeCount, badgeColor = "#c42828" }: NavItemProps) {
  return (
    <Link href={href}>
      <div
        data-testid={`nav-${href.replace(/\//g, "-").slice(1) || "dashboard"}`}
        style={{
          height: 36,
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
          cursor: "pointer",
          overflow: "hidden",
          whiteSpace: "nowrap",
          margin: "1px 6px",
          borderRadius: 8,
          background: isActive ? "var(--sb-active)" : "transparent",
          position: "relative",
          transition: "background 0.1s",
        } as CSSProperties}
        onMouseEnter={(e) => {
          if (!isActive) (e.currentTarget as HTMLElement).style.background = "var(--sb-hover)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
        }}
      >
        {isActive && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 8,
              bottom: 8,
              width: 2.5,
              background: "#e07830",
              borderRadius: "0 2px 2px 0",
            }}
          />
        )}
        <div
          style={{
            width: 32,
            height: 36,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isActive ? "var(--accent)" : "var(--sb-ink2)",
            transition: "color 0.1s",
          }}
        >
          {Icon && <Icon size={15} />}
        </div>
        <span
          style={{
            fontSize: 13,
            fontWeight: isActive ? 500 : 400,
            color: isActive ? "var(--sb-ink)" : "var(--sb-ink2)",
            opacity: isExpanded ? 1 : 0,
            marginLeft: 4,
            transition: "opacity 0.12s 0.04s, color 0.1s",
            flex: 1,
          } as CSSProperties}
        >
          {label}
        </span>
        {badgeCount && badgeCount > 0 && isExpanded && (
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 700,
              minWidth: 16,
              height: 16,
              borderRadius: 8,
              background: badgeColor,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 4px",
              flexShrink: 0,
            }}
          >
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}
      </div>
    </Link>
  );
}

/* ── NavGroupLabel ─────────────────────────────────────────────────────── */
function NavGroupLabel({ label, isExpanded }: { label: string; isExpanded: boolean }) {
  if (!isExpanded) return null;
  return (
    <div
      style={{
        height: 30,
        padding: "10px 16px 4px",
        fontSize: 9.5,
        fontWeight: 600,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "var(--sb-ink3)",
        display: "flex",
        alignItems: "flex-end",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </div>
  );
}

/* ── Props ─────────────────────────────────────────────────────────────── */
export interface NavSidebarProps {
  isExpanded: boolean;
  isPinned: boolean;
  onPinToggle: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onLauncherOpen: () => void;
}

/* ── NavSidebar ────────────────────────────────────────────────────────── */
export function NavSidebar({
  isExpanded,
  isPinned,
  onPinToggle,
  onMouseEnter,
  onMouseLeave,
  onLauncherOpen,
}: NavSidebarProps) {
  const [location] = useLocation();
  const { visibleGroups, roles } = usePermissions();
  const { data: pendingWork } = usePendingWork();
  const { user } = useAuth();

  const activeModule = detectModule(location);
  const moduleDef = ALL_MODULES.find((m) => m.key === activeModule);
  const moduleColor = moduleDef?.color || "#6b7280";
  const moduleLabel = moduleDef?.label || "Dashboard";

  const targetGroupKeys = MODULE_TO_GROUPS[activeModule] || ["admin"];
  const activeGroups = visibleGroups.filter((g) => targetGroupKeys.includes(g.key));

  const initials = user ? getInitials(user.username) : "U";
  const isOnlyOperator = roles.length === 1 && roles[0].role === "OPERATOR";

  if (isOnlyOperator) return null;

  return (
    <aside
      style={{
        width: isExpanded ? 220 : 52,
        transition: "width 0.22s cubic-bezier(0.2,0,0,1)",
        background: "var(--sb)",
        borderRight: "1px solid var(--sb-border)",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: 80,
        willChange: "width",
        position: "relative",
      } as CSSProperties}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* ── Logo header ─────────────────────────────────────── */}
      <div
        onClick={onLauncherOpen}
        style={{
          height: 56,
          borderBottom: "1px solid var(--sb-border)",
          display: "flex",
          alignItems: "center",
          padding: "0 12px",
          gap: 12,
          cursor: "pointer",
          flexShrink: 0,
          position: "relative",
        }}
      >
        {/* Amber logomark */}
        <div
          style={{
            width: 28,
            height: 28,
            background: "#e07830",
            borderRadius: 7,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: isExpanded
              ? "0 2px 12px rgba(224,120,48,.45)"
              : "0 2px 8px rgba(224,120,48,.35)",
            transition: "box-shadow 0.2s",
          }}
        >
          <svg viewBox="0 0 14 14" fill="none" style={{ width: 14, height: 14 }}>
            <path d="M7 1.5L12.5 4.5V9.5L7 12.5L1.5 9.5V4.5L7 1.5Z" stroke="white" strokeWidth="1.4" />
            <path d="M7 4.5L9.5 6V8.5L7 10L4.5 8.5V6L7 4.5Z" fill="white" opacity=".55" />
          </svg>
        </div>

        {/* Wordmark — fades in when expanded */}
        <div
          style={{
            overflow: "hidden",
            whiteSpace: "nowrap",
            opacity: isExpanded ? 1 : 0,
            transform: isExpanded ? "translateX(0)" : "translateX(-4px)",
            transition: "opacity 0.15s 0.04s, transform 0.15s 0.04s",
            flex: 1,
          } as CSSProperties}
        >
          <div
            style={{
              fontFamily: "var(--font-heading)",
              fontStyle: "italic",
              fontSize: 15,
              color: "var(--sb-ink)",
              lineHeight: 1,
              letterSpacing: "0.01em",
            }}
          >
            Aegis
          </div>
          <div
            style={{
              fontSize: 9.5,
              color: "var(--sb-ink3)",
              marginTop: 3,
              letterSpacing: "0.04em",
            }}
          >
            OMMI FORGE · MALUR
          </div>
        </div>

        {/* Pin button */}
        {isExpanded && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPinToggle();
            }}
            title={isPinned ? "Unpin sidebar" : "Pin sidebar open"}
            style={{
              width: 22,
              height: 22,
              borderRadius: 5,
              border: `1px solid ${isPinned ? "#3a1c08" : "var(--sb-border2)"}`,
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: isPinned ? "#e07830" : "var(--sb-ink3)",
              flexShrink: 0,
            }}
            data-testid="btn-sidebar-pin"
          >
            {isPinned ? <PinOff size={10} /> : <Pin size={10} />}
          </button>
        )}
      </div>

      {/* ── Module row ──────────────────────────────────────── */}
      <div
        style={{
          padding: 10,
          borderBottom: "1px solid var(--sb-border)",
          flexShrink: 0,
        }}
      >
        <button
          onClick={onLauncherOpen}
          data-testid="btn-module-switcher"
          style={{
            width: "100%",
            height: 32,
            borderRadius: 8,
            background: "var(--sb-hover)",
            border: "1px solid var(--sb-border2)",
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
            overflow: "hidden",
            transition: "background 0.12s, border-color 0.12s",
          } as CSSProperties}
        >
          <div
            style={{
              width: 32,
              height: 32,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: moduleColor,
                flexShrink: 0,
              }}
            />
          </div>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: "var(--sb-ink2)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.12s 0.04s",
              flex: 1,
              textAlign: "left",
            } as CSSProperties}
          >
            {moduleLabel}
          </span>
          <span
            style={{
              fontSize: 9.5,
              color: "var(--sb-ink3)",
              whiteSpace: "nowrap",
              paddingRight: 9,
              letterSpacing: "0.04em",
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.12s",
            } as CSSProperties}
          >
            Switch ›
          </span>
        </button>
      </div>

      {/* ── Nav items ───────────────────────────────────────── */}
      <nav
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          padding: "8px 0",
        }}
      >
        {/* Dashboard always at top */}
        <NavItem
          href="/"
          icon={LayoutDashboard}
          label="Dashboard"
          isActive={location === "/"}
          isExpanded={isExpanded}
        />

        {/* Active module groups */}
        {activeGroups.map((group) => (
          <div key={group.key}>
            <NavGroupLabel label={group.title} isExpanded={isExpanded} />
            {group.items.map((item) => {
              const pendingCount = getPendingCountForModule(pendingWork, item.module);
              const Icon = ITEM_ICONS[item.url];
              const isActive =
                location === item.url ||
                (item.url !== "/" && location.startsWith(item.url + "/"));
              return (
                <NavItem
                  key={item.url}
                  href={item.url}
                  icon={Icon}
                  label={item.title}
                  isActive={isActive}
                  isExpanded={isExpanded}
                  badgeCount={pendingCount}
                />
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── Footer ──────────────────────────────────────────── */}
      <div
        style={{
          borderTop: "1px solid var(--sb-border)",
          padding: 10,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          cursor: "default",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: "linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 600,
            color: "white",
            flexShrink: 0,
            letterSpacing: "0.03em",
          }}
        >
          {initials}
        </div>
        {/* Name + role */}
        <div
          style={{
            marginLeft: 9,
            overflow: "hidden",
            opacity: isExpanded ? 1 : 0,
            whiteSpace: "nowrap",
            transition: "opacity 0.12s 0.04s",
          } as CSSProperties}
        >
          <div style={{ fontSize: 12.5, fontWeight: 500, color: "var(--sb-ink)" }}>
            {user?.username || ""}
          </div>
          <div style={{ fontSize: 10.5, color: "var(--sb-ink3)", marginTop: 1 }}>
            {user?.role ? formatRole(user.role) : ""}
          </div>
        </div>
      </div>
    </aside>
  );
}
