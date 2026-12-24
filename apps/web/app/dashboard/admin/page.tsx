import Link from "next/link";
import { Coins, Layers, Tractor, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { BarChart } from "@/components/dashboard/chart";
import { StatsCard } from "@/components/dashboard/stats-card";
import { formatBdt } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { getAdminBatchStats, getAdminOrderStats } from "@/lib/stats";
import { getUserStats } from "@/lib/users";

export const metadata = { title: "Admin Dashboard — KrishiHaat" };

export default async function AdminOverviewPage() {
  const user = await requireRole("admin", "/dashboard/admin");

  const [users, batches, orders] = await Promise.all([
    getUserStats(),
    getAdminBatchStats(),
    getAdminOrderStats(),
  ]);

  const pendingHint =
    users.pendingVerifications > 0
      ? `${users.pendingVerifications} waiting for verification`
      : "All operators verified";

  return (
    <>
      <PageHeader
        title="Overview Analytics"
        description={`Welcome, ${user.name}. Platform numbers are computed with MongoDB aggregation pipelines ($match, $group, $sum).`}
        action={
          <Link
            href="/dashboard/admin/users"
            className="text-sm font-medium text-green-700 hover:underline"
          >
            Review pending operators
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Users" value={users.totalUsers} icon={Users} tone="green" />
        <StatsCard
          label="Total Operators"
          value={users.totalOperators}
          icon={Tractor}
          tone="blue"
          hint={pendingHint}
        />
        <StatsCard
          label="Total Batches"
          value={batches.totalBatches}
          icon={Layers}
          tone="amber"
          hint={`${batches.openBatches} open for pre-order`}
        />
        <StatsCard
          label="Total Revenue (BDT)"
          value={formatBdt(orders.revenue)}
          icon={Coins}
          tone="purple"
          hint={`${orders.paidOrders} paid orders`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <BarChart title="Orders per month" data={orders.chart} />
        <BarChart
          title="Sold kg per batch (top 6)"
          data={batches.chart}
          unit=" kg"
        />
      </div>
    </>
  );
}
