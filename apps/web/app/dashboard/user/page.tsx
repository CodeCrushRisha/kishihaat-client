import Link from "next/link";
import { Package, Scale, ShoppingCart, Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentBadge, StatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { formatBdt, formatDate } from "@/lib/format";
import { getOrdersByBuyer } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export default async function UserOverviewPage() {
  const user = await requireRole("user", "/dashboard/user");
  const orders = await getOrdersByBuyer(user.email);

  const activeOrders = orders.filter(
    (order) => order.status === "confirmed" || order.status === "dispatched",
  );
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const totalKg = paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
  const totalSpent = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const recent = orders.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Welcome back, ${user.name}. Here is your pre-order activity.`}
        action={
          <ButtonLink href="/batches" size="md">
            Browse Harvests
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Orders" value={orders.length} icon={ShoppingCart} tone="green" />
        <StatsCard
          label="Active Orders"
          value={activeOrders.length}
          icon={Package}
          tone="blue"
          hint="Confirmed + dispatched"
        />
        <StatsCard
          label="Total Kg Purchased"
          value={`${totalKg.toLocaleString()} kg`}
          icon={Scale}
          tone="amber"
          hint="From paid orders"
        />
        <StatsCard
          label="Total Spent (BDT)"
          value={formatBdt(totalSpent)}
          icon={Wallet}
          tone="purple"
          hint="From paid orders"
        />
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Recent Orders</h2>
          <Link
            href="/dashboard/user/orders"
            className="text-sm font-medium text-green-700 hover:underline"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            className="border-0"
            title="No orders yet"
            description="When you pre-order a harvest, it will show up here."
            action={
              <ButtonLink href="/batches" variant="outline" size="sm">
                Browse Harvests
              </ButtonLink>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((order) => (
              <li
                key={order._id}
                className="flex flex-wrap items-center gap-3 px-5 py-3.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">
                    {order.batchTitle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(order.harvestDate)} · {order.farmName || "—"}
                  </p>
                </div>
                <span className="text-muted-foreground">{order.quantityKg} kg</span>
                <span className="font-semibold text-foreground">
                  {formatBdt(order.totalAmount)}
                </span>
                <StatusBadge status={order.status} />
                <PaymentBadge paymentStatus={order.paymentStatus} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
