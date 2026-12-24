import { Receipt, Sprout, Tractor, Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { BarChart } from "@/components/dashboard/chart";
import { StatsCard } from "@/components/dashboard/stats-card";
import { formatBdt } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { getOperatorStats } from "@/lib/stats";

export const metadata = { title: "Operator Dashboard — KrishiHaat" };

export default async function OperatorOverviewPage() {
  const user = await requireRole("operator", "/dashboard/operator");
  const stats = await getOperatorStats(user.email);

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Welcome, ${user.name}. Statistics are computed with MongoDB aggregation pipelines.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Batches" value={stats.totalBatches} icon={Tractor} tone="green" />
        <StatsCard label="Open Batches" value={stats.openBatches} icon={Sprout} tone="blue" />
        <StatsCard
          label="Total Kg Sold"
          value={`${stats.soldKg.toLocaleString()} kg`}
          icon={Receipt}
          tone="amber"
        />
        <StatsCard
          label="Total Revenue (BDT)"
          value={formatBdt(stats.revenue)}
          icon={Wallet}
          tone="purple"
          hint="Valid payments only"
        />
      </div>

      <div className="mt-6">
        <BarChart
          title="Sold kg per batch (top 5)"
          data={stats.chart}
          unit=" kg"
        />
      </div>
    </>
  );
}
