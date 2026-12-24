export type Role = "user" | "operator" | "admin";

export const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

/** The dashboard home for a role (used for redirects and the profile dropdown). */
export function dashboardPath(role: Role): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}
