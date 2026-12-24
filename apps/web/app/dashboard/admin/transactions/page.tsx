import { Coins } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { TransactionsTable } from "@/components/admin/transactions-table";
import { formatBdt } from "@/lib/format";
import { getAllPayments } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Transactions — KrishiHaat" };

export default async function AdminTransactionsPage() {
  await requireRole("admin", "/dashboard/admin");
  const payments = await getAllPayments();

  const validRevenue = payments
    .filter((payment) => payment.status === "VALID")
    .reduce((sum, payment) => sum + payment.amount, 0);
  const validCount = payments.filter((payment) => payment.status === "VALID").length;

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every SSLCommerz record — valid, failed and cancelled."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatsCard
          label="Total Valid Revenue"
          value={formatBdt(validRevenue)}
          icon={Coins}
          tone="green"
          hint={`${validCount} valid payments`}
        />
        <StatsCard
          label="Valid Payments"
          value={validCount}
          icon={Coins}
          tone="blue"
        />
        <StatsCard
          label="Total Records"
          value={payments.length}
          icon={Coins}
          tone="amber"
          hint="Valid + failed + cancelled"
        />
      </div>

      <TransactionsTable payments={payments} />
    </>
  );
}
