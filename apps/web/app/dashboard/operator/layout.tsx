import { requireRole } from "@/lib/session";

export default async function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("operator", "/dashboard/operator");
  return <>{children}</>;
}
