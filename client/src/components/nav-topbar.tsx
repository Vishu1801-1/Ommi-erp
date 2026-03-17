import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  Bell, LogOut, KeyRound, Search, FileText, Factory, ShoppingCart,
  MessageCircle, Package, Truck, Receipt, ClipboardList, Users,
  Boxes, User, Target, AlertCircle, Cpu, Wrench, Activity, Hammer,
  FlaskConical, type LucideIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Command, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { formatRole, DEPARTMENT_LABELS } from "@shared/permissions";
import { usePendingWork } from "@/components/pending-work-badge";
import { Link } from "wouter";
import { detectModule, ALL_MODULES } from "@/components/module-launcher";

/* ── Search types ────────────────────────────────────────────────────── */
interface SearchItem {
  id: string;
  label: string;
  sublabel: string;
  url: string;
}
interface SearchGroup {
  type: string;
  label: string;
  module: string;
  url: string;
  items: SearchItem[];
}

const GROUP_ICON_MAP: Record<string, LucideIcon> = {
  job_card: FileText,
  work_order: Factory,
  sales_order: ShoppingCart,
  enquiry: MessageCircle,
  purchase_order: Package,
  purchase_req: ClipboardList,
  grn: Truck,
  invoice: Receipt,
  heat_number: Activity,
  ncr: AlertCircle,
  equipment: Cpu,
  mwo: Wrench,
  spare_part: Wrench,
  party: Users,
  product: Boxes,
  material_grade: FlaskConical,
  die: Hammer,
  employee: User,
  lead: Target,
};
function getGroupIcon(type: string): LucideIcon {
  return GROUP_ICON_MAP[type] ?? Search;
}

/* ── Helpers ─────────────────────────────────────────────────────────── */
function getInitials(username: string): string {
  const parts = username.trim().split(/[\s_]+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return username.slice(0, 2).toUpperCase();
}

function useTotalPendingCount(roles: { role: string }[], pendingWork: Record<string, number> | undefined): number {
  if (!pendingWork) return 0;
  const primaryRole = roles[0]?.role || "VIEWER";
  const counts: Record<string, number[]> = {
    OPERATOR: [pendingWork.activeWorkOrders ?? 0],
    SUPERVISOR: [pendingWork.activeWorkOrders ?? 0, pendingWork.pendingJobCards ?? 0],
    QUALITY_INSPECTOR: [pendingWork.pendingInspections ?? 0, pendingWork.openNcrs ?? 0],
    MAINTENANCE_TECH: [pendingWork.openMwoS ?? 0],
    PURCHASE_OFFICER: [pendingWork.pendingPrs ?? 0, pendingWork.pendingPos ?? 0],
    STORE_KEEPER: [pendingWork.pendingGrns ?? 0],
    ACCOUNTS_OFFICER: [pendingWork.unpaidInvoices ?? 0],
    SALES_EXECUTIVE: [pendingWork.activeEnquiries ?? 0],
    PRODUCTION_PLANNER: [pendingWork.pendingJobCards ?? 0],
    DIRECTOR: [pendingWork.totalPendingActions ?? 0],
    ADMIN: [pendingWork.totalPendingActions ?? 0],
  };
  return (counts[primaryRole] ?? []).reduce((a, b) => a + b, 0);
}

function useLiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function formatClock(d: Date): string {
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
}
function formatDate(d: Date): string {
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

/* ── NavTopbar ───────────────────────────────────────────────────────── */
export function NavTopbar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { visibleGroups, roles } = usePermissions();
  const { data: pendingWork } = usePendingWork();
  const now = useLiveClock();

  const [cmdOpen, setCmdOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  const totalPending = useTotalPendingCount(roles, pendingWork);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(searchTerm.trim()), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // ⌘K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  // Search query
  const { data: searchData, isFetching } = useQuery<{ groups: SearchGroup[] }>({
    queryKey: [`/api/search?q=${encodeURIComponent(debouncedQ)}`],
    enabled: debouncedQ.length >= 2,
    staleTime: 10_000,
  });

  const handleClose = useCallback(() => {
    setCmdOpen(false);
    setSearchTerm("");
    setDebouncedQ("");
  }, []);

  const handleNavSelect = useCallback(
    (url: string) => {
      handleClose();
      setLocation(url);
    },
    [handleClose, setLocation]
  );

  if (!user) return null;

  const initials = getInitials(user.username);
  const visibleGroupKeys = new Set(visibleGroups.map((g) => g.key));
  const rbacFilteredGroups = (searchData?.groups ?? []).filter((g) =>
    visibleGroupKeys.has(g.module)
  );
  const filteredPages =
    searchTerm.trim().length === 0
      ? visibleGroups
      : visibleGroups
          .map((group) => ({
            ...group,
            items: group.items.filter(
              (item) =>
                item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                group.title.toLowerCase().includes(searchTerm.toLowerCase())
            ),
          }))
          .filter((g) => g.items.length > 0);

  const showDataResults = debouncedQ.length >= 2;
  const noDataResults = showDataResults && !isFetching && rbacFilteredGroups.length === 0;

  // Breadcrumb
  const activeModule = detectModule(location);
  const moduleDef = ALL_MODULES.find((m) => m.key === activeModule);
  let pageName: string | null = null;
  for (const group of visibleGroups) {
    for (const item of group.items) {
      if (item.url === location) { pageName = item.title; break; }
    }
    if (pageName) break;
  }
  if (location === "/") pageName = "Dashboard";

  return (
    <>
      <header
        className="flex items-center gap-3 px-5 border-b bg-card/95 backdrop-blur-sm"
        style={{ height: 56, flexShrink: 0, zIndex: 40, boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}
        data-testid="app-topbar"
      >
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 min-w-0 flex-shrink-0">
          {moduleDef && (
            <>
              <span
                className="flex items-center gap-1.5 text-[12px] text-muted-foreground cursor-pointer hover:text-foreground transition-colors rounded px-1.5 py-1"
                onClick={() => setLocation(moduleDef.route)}
                data-testid="breadcrumb-module"
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: moduleDef.color,
                    display: "inline-block",
                    flexShrink: 0,
                  }}
                />
                {moduleDef.label}
              </span>
              {pageName && pageName !== "Dashboard" && (
                <>
                  <span className="text-border text-[11px]">›</span>
                  <span className="text-[13.5px] font-medium text-foreground truncate max-w-[200px]" data-testid="breadcrumb-page">
                    {pageName}
                  </span>
                </>
              )}
              {(!pageName || pageName === "Dashboard") && (
                <span className="text-[13.5px] font-medium text-foreground" data-testid="breadcrumb-page">
                  Dashboard
                </span>
              )}
            </>
          )}
        </div>

        {/* Search */}
        <div className="flex-1 max-w-[380px]">
          <button
            onClick={() => setCmdOpen(true)}
            className="w-full h-[34px] flex items-center gap-2 px-3 rounded-[9px] border bg-muted text-muted-foreground text-[13px] transition-all hover:border-border hover:bg-muted/80"
            data-testid="btn-topbar-search"
          >
            <Search className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="flex-1 text-left">Search everything…</span>
            <kbd className="hidden sm:flex items-center gap-0.5 rounded border bg-background/60 px-1.5 text-[9.5px] font-mono text-muted-foreground">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
          {/* Live clock */}
          <div
            className="hidden md:flex items-center gap-2 h-[32px] px-3 rounded-lg border bg-muted text-[12px] font-medium text-muted-foreground select-none"
            data-testid="topbar-clock"
          >
            <span
              className="w-[6px] h-[6px] rounded-full bg-green-500 flex-shrink-0 status-pulse"
            />
            <span className="font-mono-var">{formatDate(now)} · {formatClock(now)}</span>
          </div>

          <div className="w-px h-5 bg-border mx-0.5" />

          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/action-board")}
              data-testid="button-notifications"
              title="Action Board"
            >
              <Bell className="h-4 w-4" />
            </Button>
            {totalPending > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white px-1 pointer-events-none"
                data-testid="badge-notification-count"
              >
                {totalPending > 99 ? "99+" : totalPending}
              </span>
            )}
          </div>

          <ThemeToggle />

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-[11px] font-semibold bg-primary/15 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" data-testid="dropdown-user-menu">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-1.5 py-1">
                  <span className="font-semibold text-sm" data-testid="text-username">
                    {user.username}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0" data-testid="text-role">
                      {formatRole(user.role)}
                    </Badge>
                    {user.department && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0" data-testid="text-department">
                        {DEPARTMENT_LABELS[user.department] || user.department}
                      </Badge>
                    )}
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild data-testid="menu-item-change-password">
                <Link href="/change-password" className="flex items-center gap-2 cursor-pointer">
                  <KeyRound className="h-4 w-4" />
                  Change Password
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Command palette */}
      <Dialog
        open={cmdOpen}
        onOpenChange={(open) => {
          if (!open) handleClose();
          else setCmdOpen(true);
        }}
      >
        <DialogContent className="overflow-hidden p-0 shadow-lg max-w-2xl [&>button:last-child]:hidden">
          <Command
            shouldFilter={false}
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5"
          >
            <CommandInput
              placeholder="Search job cards, orders, parts, people…"
              value={searchTerm}
              onValueChange={setSearchTerm}
              data-testid="input-command-search"
            />
            <CommandList>
              {filteredPages.length > 0 && (
                <CommandGroup heading="Pages">
                  {filteredPages.flatMap((group) =>
                    group.items.map((item) => (
                      <CommandItem
                        key={`${group.key}-${item.url}`}
                        value={`page-${group.key}-${item.url}`}
                        onSelect={() => handleNavSelect(item.url)}
                        data-testid={`cmd-item-${item.url.replace(/\//g, "-").slice(1)}`}
                      >
                        <div className="flex items-center justify-between w-full gap-2">
                          <span>{item.title}</span>
                          <span className="text-xs text-muted-foreground">{group.title}</span>
                        </div>
                      </CommandItem>
                    ))
                  )}
                </CommandGroup>
              )}

              {showDataResults && (
                <>
                  {filteredPages.length > 0 && <CommandSeparator />}
                  {isFetching && (
                    <CommandGroup heading="Searching…">
                      <CommandItem disabled value="__loading__">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                          </svg>
                          <span className="text-sm">Searching across all records…</span>
                        </div>
                      </CommandItem>
                    </CommandGroup>
                  )}
                  {!isFetching &&
                    rbacFilteredGroups.map((group) => {
                      const Icon = getGroupIcon(group.type);
                      return (
                        <CommandGroup key={group.type} heading={group.label}>
                          {group.items.map((item) => (
                            <CommandItem
                              key={item.id}
                              value={`${group.type}-${item.id}`}
                              onSelect={() => handleNavSelect(group.url)}
                              data-testid={`cmd-item-${group.type}-${item.id}`}
                            >
                              <div className="flex items-center gap-2 w-full min-w-0">
                                <Icon className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                                <span className="font-medium flex-shrink-0">{item.label}</span>
                                {item.sublabel && (
                                  <span className="text-xs text-muted-foreground truncate">{item.sublabel}</span>
                                )}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      );
                    })}
                  {noDataResults && filteredPages.length === 0 && (
                    <CommandEmpty>No results for &ldquo;{debouncedQ}&rdquo;</CommandEmpty>
                  )}
                  {noDataResults && filteredPages.length > 0 && (
                    <CommandGroup heading="Data">
                      <CommandItem disabled value="__no_data__">
                        <span className="text-sm text-muted-foreground">
                          No matching records for &ldquo;{debouncedQ}&rdquo;
                        </span>
                      </CommandItem>
                    </CommandGroup>
                  )}
                </>
              )}
              {!showDataResults && filteredPages.length === 0 && (
                <CommandEmpty>No pages found.</CommandEmpty>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
