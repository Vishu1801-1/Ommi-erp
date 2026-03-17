import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  ClipboardList,
  Factory,
  Boxes,
  MoreHorizontal,
  Target,
  BarChart3,
  TrendingUp,
  Activity,
  Wrench,
  PackageSearch,
  ClipboardCheck,
  ShoppingCart,
  Truck,
  MessageCircle,
  LogOut,
  ChevronRight,
  FlaskConical,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { formatRole } from "@shared/permissions";
import { useIsMobile } from "@/hooks/use-mobile";

interface NavTab {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefix?: string;
}

function getTabsForRole(role: string): NavTab[] {
  if (role === "OPERATOR" || role === "SUPERVISOR") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Job Cards", href: "/job-cards", icon: ClipboardList, matchPrefix: "/job-cards" },
      { label: "Work Orders", href: "/work-orders", icon: Factory, matchPrefix: "/work-orders" },
      { label: "MES", href: "/mes", icon: Activity, matchPrefix: "/mes" },
    ];
  }
  if (role === "MAINTENANCE_MANAGER" || role === "MAINTENANCE_TECH") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Equipment", href: "/equipment", icon: PackageSearch, matchPrefix: "/equipment" },
      { label: "Readings", href: "/cmms/meter-readings", icon: Activity, matchPrefix: "/cmms/meter" },
      { label: "PM", href: "/cmms/pm-checklists", icon: ClipboardCheck, matchPrefix: "/cmms/pm" },
    ];
  }
  if (role === "WAREHOUSE_MANAGER" || role === "STORE_KEEPER") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "GRN", href: "/wms/goods-receipt", icon: Truck, matchPrefix: "/wms/goods" },
      { label: "Inventory", href: "/wms/inventory", icon: Boxes, matchPrefix: "/wms/inventory" },
      { label: "Stock Take", href: "/wms/stock-take", icon: ClipboardCheck, matchPrefix: "/wms/stock-take" },
    ];
  }
  if (role === "QUALITY_MANAGER" || role === "INSPECTOR" || role === "QUALITY_INSPECTOR") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Inspections", href: "/inspections", icon: ClipboardCheck, matchPrefix: "/inspections" },
      { label: "NCR", href: "/ncr", icon: Target, matchPrefix: "/ncr" },
      { label: "Test Certs", href: "/test-certificates", icon: ClipboardList, matchPrefix: "/test-cert" },
    ];
  }
  if (role === "PURCHASE_MANAGER" || role === "PURCHASE_OFFICER") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "POs", href: "/purchase-orders", icon: ShoppingCart, matchPrefix: "/purchase-orders" },
      { label: "Requisitions", href: "/purchase-requisitions", icon: ClipboardList, matchPrefix: "/purchase-req" },
      { label: "GRN", href: "/wms/goods-receipt", icon: Truck, matchPrefix: "/wms/goods" },
    ];
  }
  if (role === "MARKETING" || role === "SALES_EXECUTIVE") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Enquiries", href: "/enquiries", icon: MessageCircle, matchPrefix: "/enquiries" },
      { label: "Quotations", href: "/quotations", icon: ClipboardList, matchPrefix: "/quotations" },
      { label: "CRM", href: "/crm", icon: TrendingUp, matchPrefix: "/crm" },
    ];
  }
  if (role === "FINANCE_MANAGER" || role === "ACCOUNTS_OFFICER") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Invoices", href: "/invoices", icon: ClipboardList, matchPrefix: "/invoices" },
      { label: "Payables", href: "/payables", icon: Wrench, matchPrefix: "/payables" },
      { label: "Receivables", href: "/receivables", icon: BarChart3, matchPrefix: "/receivables" },
    ];
  }
  if (role === "DESIGN") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Workspace", href: "/engineering/process-workspace", icon: FlaskConical, matchPrefix: "/engineering" },
      { label: "Routing", href: "/mes/routing", icon: ClipboardList, matchPrefix: "/mes/routing" },
      { label: "Products", href: "/products", icon: Boxes, matchPrefix: "/products" },
    ];
  }
  if (role === "PRODUCTION_MANAGER") {
    return [
      { label: "Home", href: "/", icon: LayoutDashboard },
      { label: "Job Cards", href: "/job-cards", icon: ClipboardList, matchPrefix: "/job-cards" },
      { label: "MES", href: "/mes", icon: Factory, matchPrefix: "/mes" },
      { label: "Planning", href: "/aps", icon: BarChart3, matchPrefix: "/aps" },
    ];
  }
  // DIRECTOR, ADMIN, default
  return [
    { label: "Home", href: "/", icon: LayoutDashboard },
    { label: "KPIs", href: "/kpi-dashboard", icon: BarChart3, matchPrefix: "/kpi" },
    { label: "Daily", href: "/daily-progress", icon: TrendingUp, matchPrefix: "/daily" },
    { label: "Actions", href: "/action-board", icon: Target, matchPrefix: "/action-board" },
  ];
}

function getInitials(username: string): string {
  const parts = username.trim().split(/[\s_]+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

export function MobileNavBar() {
  const isMobile = useIsMobile();
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { visibleGroups } = usePermissions();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!isMobile || !user) return null;

  const primaryRole = user.role || "VIEWER";
  const tabs = getTabsForRole(primaryRole);

  const isTabActive = (tab: NavTab) => {
    if (tab.href === "/") return location === "/";
    if (tab.matchPrefix) return location.startsWith(tab.matchPrefix);
    return location === tab.href;
  };

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/60 md:hidden"
        style={{
          background: "hsl(var(--background) / 0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
        data-testid="mobile-nav-bar"
      >
        <div className="flex items-stretch justify-around" style={{ height: "49px" }}>
          {tabs.map((tab) => {
            const active = isTabActive(tab);
            const Icon = tab.icon;
            return (
              <Link key={tab.href} href={tab.href} className="flex-1">
                <div
                  className="relative flex flex-col items-center justify-center gap-[3px] h-full transition-all duration-150"
                  style={{ color: active ? "var(--accent)" : "hsl(var(--muted-foreground) / 0.7)" }}
                  data-testid={`mobile-tab-${tab.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {active && <div className="mobile-tab-indicator" />}
                  <div className={`flex items-center justify-center w-8 h-7 transition-all duration-150 ${active ? "scale-105" : ""}`}>
                    <Icon className="h-[22px] w-[22px] transition-all duration-150" />
                  </div>
                  <span className={`text-[10px] leading-none ${active ? "font-semibold" : "font-medium opacity-70"}`}>
                    {tab.label}
                  </span>
                </div>
              </Link>
            );
          })}

          <button
            onClick={() => setMoreOpen(true)}
            className="flex-1 flex flex-col items-center justify-center gap-[3px] h-full text-muted-foreground/70"
            data-testid="mobile-tab-more"
          >
            <div className="flex items-center justify-center rounded-xl w-8 h-7">
              <MoreHorizontal className="h-[22px] w-[22px] opacity-60" />
            </div>
            <span className="text-[10px] font-medium leading-none opacity-70">More</span>
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent
          side="bottom"
          className="flex flex-col p-0"
          style={{
            height: "88dvh",
            borderRadius: "20px 20px 0 0",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
          data-testid="sheet-more-nav"
        >
          <div className="w-10 h-1 rounded-full bg-muted-foreground/25 mx-auto mt-3 mb-1 flex-shrink-0" />

          <SheetHeader className="px-5 pt-2 pb-4 border-b border-border/60 flex-shrink-0">
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11">
                <AvatarFallback className="text-sm font-semibold bg-primary/15 text-primary">
                  {getInitials(user.username)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <SheetTitle className="text-[15px] font-semibold truncate text-left">{user.username}</SheetTitle>
                <div className="flex gap-1 mt-1">
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 rounded-full">
                    {formatRole(user.role)}
                  </Badge>
                </div>
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto scroll-ios px-5 py-4">
            {visibleGroups.map((group) => (
              <div key={group.key} className="mb-6">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                  {group.title}
                </p>
                <div className="rounded-xl border border-border/50 overflow-hidden bg-card">
                  {group.items.map((item, idx) => {
                    const isActive = location === item.url;
                    const isLast = idx === group.items.length - 1;
                    return (
                      <Link key={item.url} href={item.url}>
                        <div
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center justify-between px-4 py-3 cursor-pointer active-scale ${
                            isActive ? "bg-primary/8 text-primary" : "text-foreground"
                          } ${!isLast ? "border-b border-border/40" : ""}`}
                          data-testid={`more-nav-${item.url.replace(/\//g, "-").slice(1)}`}
                        >
                          <span className={`text-[15px] ${isActive ? "font-semibold" : "font-normal"}`}>{item.title}</span>
                          <ChevronRight className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-primary" : "text-muted-foreground/40"}`} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="pb-2" />
          </div>

          <div className="px-5 py-4 border-t border-border/60 flex-shrink-0">
            <Button
              variant="outline"
              className="w-full h-11 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 rounded-xl text-[15px]"
              onClick={() => { setMoreOpen(false); logout(); }}
              data-testid="mobile-btn-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
