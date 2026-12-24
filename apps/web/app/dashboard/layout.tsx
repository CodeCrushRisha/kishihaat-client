import { DashboardShell } from "@/components/dashboard/shell";
import { requireUser } from "@/lib/session";

/** Dashboard layout: protects every /dashboard route (session + role checks live here). */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
