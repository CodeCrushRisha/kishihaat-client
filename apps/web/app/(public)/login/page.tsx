import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser } from "@/lib/session";
import { dashboardPath } from "@/lib/roles";

export const metadata = { title: "Login — KrishiHaat" };

/** Logged-in visitors never see the login form — they go to their dashboard. */
export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(dashboardPath(user.role));

  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
