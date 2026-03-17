import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  Factory,
  Warehouse,
  ClipboardCheck,
  Wallet,
  Shield,
  ChevronRight,
  Boxes,
  Users,
  Hammer,
  MessageCircle,
  FileSpreadsheet,
  FileText,
  Truck,
  Receipt,
  ListChecks,
  Brain,
  Cpu,
  ShoppingCart,
  Wrench,
  Settings,
  Calculator,
  BookOpen,
  TrendingUp,
  BarChart3,
  Target,
  ClipboardList,
  UserCog,
  Network,
  Layers,
  Activity,
  HardHat,
  FlaskConical,
  Ruler,
  Play,
  Calendar,
  FileSearch,
  Globe2,
  BadgeCheck,
  Handshake,
  ListOrdered,
  Recycle,
  Scale,
  PackageSearch,
  ArrowRightFromLine,
  PackageCheck,
  ArrowLeftRight,
  ClipboardEdit,
} from "lucide-react";
import logoImage from "@assets/logo.png";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { usePermissions } from "@/hooks/use-permissions";
import { usePendingWork, getPendingCountForModule, PendingBadge } from "@/components/pending-work-badge";
import { formatRole, DEPARTMENT_LABELS } from "@shared/permissions";
import type { SidebarNavGroup } from "@shared/permissions";

type IconComponent = React.ComponentType<{ className?: string }>;

const GROUP_ICONS: Record<string, IconComponent> = {
  "sales-crm": TrendingUp,
  production: Factory,
  "shop-floor": Play,
  warehouse: Warehouse,
  procurement: ShoppingCart,
  quality: ClipboardCheck,
  maintenance: Wrench,
  finance: Wallet,
  ehs: Shield,
  master: Package,
  admin: Settings,
};

const ITEM_ICONS: Record<string, IconComponent> = {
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
  "/chart-of-accounts": BookOpen,
  "/journal-entries": FileSpreadsheet,
  "/payables": TrendingUp,
  "/receivables": TrendingUp,
  "/payments": Wallet,
  "/gst-returns": FileText,
  "/settings/costing-rates": Calculator,
  "/ehs/incidents": Shield,
  "/ehs/training": HardHat,
  "/employees": Users,
  "/hr/departments": Layers,
  "/hr/designations": Target,
  "/user-management": UserCog,
  "/portal-users": Users,
  "/analytics": BarChart3,
  "/integration-hub": Network,
  "/action-board": ClipboardList,
  "/kpi-assignments": Target,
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
  "/engineering/process-workspace": ClipboardList,
  "/mes/lines": ListChecks,
};

const STORAGE_KEY = "sidebar_expanded_groups";

const ADMIN_GROUP_KEY = "admin";

export function AppSidebar() {
  const [location] = useLocation();
  const { visibleGroups, roles, isMultiRole } = usePermissions();
  const { data: pendingWork } = usePendingWork();

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          return new Set<string>();
        }
      }
    }
    return new Set<string>();
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(expandedGroups)));
  }, [expandedGroups]);

  useEffect(() => {
    for (const group of visibleGroups) {
      if (group.items.some((item) => item.url === location)) {
        setExpandedGroups(new Set([group.key]));
        break;
      }
    }
  }, [location, visibleGroups]);

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups((prev) =>
      prev.has(groupKey) ? new Set<string>() : new Set<string>([groupKey])
    );
  };

  const isGroupActive = (group: SidebarNavGroup) => {
    return group.items.some((item) => location === item.url);
  };

  const isOnlyOperator = roles.length === 1 && roles[0].role === "OPERATOR";
  if (isOnlyOperator) {
    return null;
  }

  const mainGroups = visibleGroups.filter((g) => g.key !== ADMIN_GROUP_KEY);
  const adminGroup = visibleGroups.find((g) => g.key === ADMIN_GROUP_KEY);

  function renderGroup(group: SidebarNavGroup) {
    const GroupIcon = GROUP_ICONS[group.key] || Package;
    const groupActive = isGroupActive(group);
    return (
      <Collapsible
        key={group.key}
        open={expandedGroups.has(group.key)}
        onOpenChange={() => toggleGroup(group.key)}
      >
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              className={`h-9 rounded-md text-sm font-medium transition-colors ${
                groupActive
                  ? "bg-sidebar-accent/20 text-sidebar-foreground"
                  : ""
              }`}
              data-testid={`nav-group-${group.key}`}
            >
              <GroupIcon
                className={`w-4 h-4 flex-shrink-0 ${
                  groupActive ? "text-primary" : "opacity-60"
                }`}
              />
              <span className="flex-1 truncate">{group.title}</span>
              <ChevronRight
                className={`w-3 h-3 transition-transform duration-200 opacity-40 flex-shrink-0 ${
                  expandedGroups.has(group.key) ? "rotate-90" : ""
                }`}
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
            <SidebarMenuSub className="ml-5 mt-0.5 space-y-px border-l border-sidebar-border/20 pl-3">
              {group.items.map((item) => {
                const pendingCount = getPendingCountForModule(pendingWork, item.module);
                const ItemIcon = ITEM_ICONS[item.url];
                const isActive = location === item.url;
                return (
                  <SidebarMenuSubItem key={item.url}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={isActive}
                      data-testid={`nav-${item.url.replace(/\//g, "-").slice(1)}`}
                      className={`h-7 rounded-md text-[13px] transition-colors ${
                        isActive
                          ? "border-l-2 border-primary bg-primary/8 text-sidebar-foreground font-medium"
                          : ""
                      }`}
                    >
                      <Link href={item.url}>
                        {ItemIcon && (
                          <ItemIcon
                            className={`w-3 h-3 flex-shrink-0 ${
                              isActive ? "text-primary" : "text-sidebar-foreground/50"
                            }`}
                          />
                        )}
                        <span className="truncate">{item.title}</span>
                        <PendingBadge count={pendingCount} />
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                );
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <Sidebar className="border-r-0">
      <SidebarHeader className="px-5 py-5 border-b border-sidebar-border/40">
        <img src={logoImage} alt="Ommi Forge" className="h-7 object-contain" data-testid="img-sidebar-logo" />
      </SidebarHeader>

      <SidebarContent className="px-3 py-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/"}
                  data-testid="nav-dashboard"
                  className="h-9 rounded-md font-medium text-sm"
                >
                  <Link href="/">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="h-px bg-sidebar-border/30 my-1.5 mx-2" />

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {mainGroups.map(renderGroup)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 pt-2 pb-3 border-t border-sidebar-border/20">
        {adminGroup && (
          <>
            <div className="h-px bg-sidebar-border/30 mb-2 mx-1" />
            <SidebarMenu className="space-y-0.5 mb-3">
              {renderGroup(adminGroup)}
            </SidebarMenu>
          </>
        )}
        {isMultiRole && (
          <div className="flex flex-wrap gap-1 mb-2" data-testid="sidebar-role-badges">
            {roles.map((r, i) => (
              <Badge
                key={`${r.role}-${r.department || i}`}
                variant="outline"
                className="text-[10px] bg-primary/10 text-primary border-primary/30"
                data-testid={`badge-sidebar-role-${r.role}`}
              >
                {formatRole(r.role)}
                {r.department ? ` (${DEPARTMENT_LABELS[r.department] || r.department})` : ""}
              </Badge>
            ))}
          </div>
        )}
        <span className="text-[11px] text-sidebar-foreground/30 font-medium tracking-wider uppercase">
          Forged in India since 1975
        </span>
      </SidebarFooter>
    </Sidebar>
  );
}
