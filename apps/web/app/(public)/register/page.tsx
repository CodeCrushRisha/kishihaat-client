import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getSessionUser } from "@/lib/session";
import { dashboardPath } from "@/lib/roles";

export const metadata = { title: "Register — KrishiHaat" };

/** Logged-in visitors never see the register form — they go to their dashboard. */
export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(dashboardPath(user.role));

  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
