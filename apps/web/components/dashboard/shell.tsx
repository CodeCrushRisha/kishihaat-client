"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CreditCard,
  Flower2,
  House,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  Package,
  Plus,
  Receipt,
  Sparkles,
  Sprout,
  Tractor,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, ROLE_LABELS, type Role } from "@/lib/roles";
import type { SessionUser } from "@/lib/session";
import { Logo } from "@/components/logo";
import { RoleBadge } from "@/components/ui/status-badge";
import { cn } from "@workspace/ui/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Record<Role, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
    { href: "/ai", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: Plus },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Tractor },
    { href: "/ai", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Flower2 },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "Batches", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/ai", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

function isActive(pathname: string, href: string) {
  if (href === "/ai") return pathname === "/ai";
  return pathname === href || pathname.startsWith(href + "/");
}

function Avatar({ user, className }: { user: SessionUser; className?: string }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className={cn("size-9 shrink-0 rounded-full object-cover ring-1 ring-border", className)}
      />
    );
  }
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white ring-1 ring-green-800",
        className,
      )}
    >
      {initials}
    </span>
  );
}

/**
 * Responsive dashboard shell: collapsible sidebar (role-based menu),
 * top bar with photo, name, role and a link back to Home.
 */
export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  }

  const items = NAV[user.role];

  const sidebar = (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-background transition-[width] duration-200",
        collapsed ? "w-20" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-border px-4",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <Logo
          href={dashboardPath(user.role)}
          className={cn(collapsed && "justify-center")}
          textClassName={cn(collapsed && "hidden")}
        />
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="hidden size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
          >
            <ArrowLeft className="size-4 rotate-180" aria-hidden />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-green-700 text-white shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="size-5 shrink-0" aria-hidden />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-border p-3">
        <Link
          href="/"
          title={collapsed ? "Back to Home" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          <House className="size-5 shrink-0" aria-hidden />
          {!collapsed && "Back to Home"}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="size-5 shrink-0" aria-hidden />
          {!collapsed && "Logout"}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {sidebar}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex size-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden size-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted lg:flex"
          >
            <LayoutDashboard className="size-4" aria-hidden />
          </button>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:flex"
            >
              <House className="size-4" aria-hidden />
              Home
            </Link>

            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <div className="flex justify-end">
                <RoleBadge role={user.role} className="mt-0.5 py-0" />
              </div>
            </div>
            <Avatar user={user} />
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </header>

        {/* Operator verification banner */}
        {user.role === "operator" && !user.isVerified && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <p className="mx-auto flex max-w-7xl items-center gap-2 font-medium">
              <Sprout className="size-4 shrink-0" aria-hidden />
              Your account is waiting for admin verification. You can create
              batches after you are verified.
            </p>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
