import { redirect } from "next/navigation";
import { dashboardPath } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

/** /dashboard → the logged-in user's own dashboard. */
export default async function DashboardIndexPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard");
  redirect(dashboardPath(user.role));
}
