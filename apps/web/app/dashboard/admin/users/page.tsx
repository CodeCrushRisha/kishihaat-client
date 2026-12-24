import { PageHeader } from "@/components/dashboard/page-header";
import { UsersTable } from "@/components/admin/users-table";
import { requireRole } from "@/lib/session";
import { getAllUsers, getUserStats } from "@/lib/users";

export const metadata = { title: "Manage Users — KrishiHaat" };

export default async function AdminUsersPage() {
  await requireRole("admin", "/dashboard/admin");
  const [users, stats] = await Promise.all([getAllUsers(), getUserStats()]);

  return (
    <>
      <PageHeader
        title="Manage Users"
        description={`${stats.totalUsers} accounts · ${stats.totalOperators} operators · ${stats.pendingVerifications} pending verification.`}
      />
      <UsersTable users={users} />
    </>
  );
}
