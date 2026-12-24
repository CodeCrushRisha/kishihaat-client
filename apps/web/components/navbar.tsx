"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { dashboardPath, type Role } from "@/lib/roles";
import { Logo } from "@/components/logo";
import { ButtonLink, cnButton } from "@/components/ui/button";
import { RoleBadge } from "@/components/ui/status-badge";

export type NavbarUser = {
  name: string;
  email: string;
  image: string | null;
  role: Role;
};

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

function is_active(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function Avatar({ user, size = "size-8" }: { user: NavbarUser; size?: string }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className={`${size} shrink-0 rounded-full object-cover ring-1 ring-border`}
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
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white ring-1 ring-green-800`}
    >
      {initials}
    </span>
  );
}

/** Sticky public navbar: logo, active-route links, auth buttons / profile dropdown, mobile menu. */
export function Navbar({ user }: { user: NavbarUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  // Close the profile dropdown on outside click.
  useEffect(() => {
    function onMouseDown(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  async function handleLogout() {
    await authClient.signOut();
    toast.success("Logged out successfully");
    setProfileOpen(false);
    router.push("/");
    router.refresh();
  }

  const navLink = (href: string, label: string, mobile = false) => (
    <Link
      key={href}
      href={href}
      className={
        mobile
          ? cnButton(
              "ghost",
              "md",
              is_active(pathname, href)
                ? "w-full justify-start bg-green-50 text-green-700 dark:bg-green-950"
                : "w-full justify-start",
            )
          : cnButton(
              "ghost",
              "md",
              is_active(pathname, href)
                ? "bg-green-50 text-green-700 dark:bg-green-950"
                : "",
            )
      }
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((link) => navLink(link.href, link.label))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-lg border border-border bg-background py-1.5 pr-2 pl-1.5 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Avatar user={user} />
                <span className="max-w-28 truncate">{user.name}</span>
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border border-border bg-popover shadow-xl"
                >
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <div className="mt-2">
                      <RoleBadge role={user.role} />
                    </div>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href={dashboardPath(user.role)}
                      role="menuitem"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                    >
                      <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                    >
                      <UserRound className="size-4 text-muted-foreground" aria-hidden />
                      Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
                    >
                      <LogOut className="size-4" aria-hidden />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="md">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" size="md">
                Register
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex size-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {LINKS.map((link) => navLink(link.href, link.label, true))}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-1">
                  <Avatar user={user} size="size-9" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <span className="ml-auto">
                    <RoleBadge role={user.role} />
                  </span>
                </div>
                <ButtonLink href={dashboardPath(user.role)} variant="outline" size="md" className="w-full">
                  <LayoutDashboard className="size-4" aria-hidden />
                  Dashboard
                </ButtonLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cnButton("danger", "md", "w-full")}
                >
                  <LogOut className="size-4" aria-hidden />
                  Logout
                </button>
              </>
            ) : (
              <>
                <ButtonLink href="/login" variant="outline" size="md" className="w-full">
                  Log in
                </ButtonLink>
                <ButtonLink href="/register" size="md" className="w-full">
                  Register
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
