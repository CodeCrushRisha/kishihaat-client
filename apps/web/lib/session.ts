import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { dashboardPath, type Role } from "@/lib/roles";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  isVerified: boolean;
};

const asString = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

const safeNext = (next: string | null | undefined): string | null =>
  next && next.startsWith("/") && !next.startsWith("//") ? next : null;

/** Cached server-side session lookup (React `cache` dedupes per request). */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user) return null;

  const raw = user as typeof user & Record<string, unknown>;
  const role: Role =
    raw.role === "operator" || raw.role === "admin" ? raw.role : "user";

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: asString(raw.image) ?? asString(user.image),
    role,
    phone: asString(raw.phone),
    district: asString(raw.district),
    address: asString(raw.address),
    farmName: asString(raw.farmName),
    isVerified: raw.isVerified === true,
  };
});

/** Require any logged-in user. Redirects to /login (remembering `next`). */
export async function requireUser(next?: string | null): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const suffix = safeNext(next) ? `?next=${encodeURIComponent(safeNext(next)!)}` : "";
    redirect(`/login${suffix}`);
  }
  return user;
}

/** Require a specific role. Wrong role → redirected to their own dashboard. */
export async function requireRole(
  roles: Role | Role[],
  next?: string | null,
): Promise<SessionUser> {
  const allowed = Array.isArray(roles) ? roles : [roles];
  const user = await requireUser(next);
  if (!allowed.includes(user.role)) {
    redirect(dashboardPath(user.role));
  }
  return user;
}
