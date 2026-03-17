import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Hammer,
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  MessageSquare,
  Search,
  LogOut,
  Menu,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

const navItems = [
  { title: "Dashboard", url: "/portal/dashboard", icon: LayoutDashboard, testId: "portal-nav-dashboard" },
  { title: "Orders", url: "/portal/orders", icon: ShoppingCart, testId: "portal-nav-orders" },
  { title: "Invoices", url: "/portal/invoices", icon: Receipt, testId: "portal-nav-invoices" },
  { title: "Complaints", url: "/portal/complaints", icon: MessageSquare, testId: "portal-nav-complaints" },
  { title: "Traceability", url: "/portal/traceability", icon: Search, testId: "portal-nav-traceability" },
];

interface PortalLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  customerName?: string;
}

export function PortalLayout({ children, onLogout, customerName }: PortalLayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {navItems.map((item) => {
        const isActive = location === item.url;
        return (
          <Link key={item.url} href={item.url}>
            <Button
              variant={isActive ? "secondary" : "ghost"}
              size="sm"
              className="justify-start gap-2 w-full md:w-auto"
              onClick={onClick}
              data-testid={item.testId}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </Button>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b sticky top-0 bg-background z-50">
        <div className="max-w-screen-xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link href="/portal/dashboard">
                <div className="flex items-center gap-3 cursor-pointer" data-testid="portal-logo">
                  <div className="flex items-center justify-center w-9 h-9 bg-primary text-primary-foreground rounded-md">
                    <Hammer className="w-5 h-5" />
                  </div>
                  <div className="hidden sm:block">
                    <h1 className="text-lg font-semibold leading-tight">Ommi Forge</h1>
                    <p className="text-xs text-muted-foreground leading-tight">Customer Portal</p>
                  </div>
                </div>
              </Link>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              <NavLinks />
            </nav>

            <div className="flex items-center gap-2">
              {customerName && (
                <span className="hidden sm:block text-sm text-muted-foreground">
                  {customerName}
                </span>
              )}
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                onClick={onLogout}
                title="Sign out"
                data-testid="button-portal-logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>

              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64">
                  <div className="flex flex-col gap-2 pt-6">
                    <NavLinks onClick={() => setMobileMenuOpen(false)} />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-screen-xl mx-auto p-4 md:p-6">
          {children}
        </div>
      </main>

      <footer className="border-t py-4">
        <div className="max-w-screen-xl mx-auto px-4 text-center text-sm text-muted-foreground">
          Ommi Forge ERP - Customer Portal
        </div>
      </footer>
    </div>
  );
}
