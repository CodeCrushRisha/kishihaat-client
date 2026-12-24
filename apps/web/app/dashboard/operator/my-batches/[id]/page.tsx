import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Receipt, Scale, Tractor, Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatsCard } from "@/components/dashboard/stats-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PaymentBadge, StatusBadge } from "@/components/ui/status-badge";
import { formatBdt, formatDate } from "@/lib/format";
import { getBatchById } from "@/lib/batches";
import { getOrdersByBatch } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Batch Orders — KrishiHaat" };

export default async function BatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("operator", "/dashboard/operator");
  const { id } = await params;

  const batch = await getBatchById(id);
  if (!batch || batch.operatorEmail !== user.email) notFound();

  const orders = await getOrdersByBatch(batch._id);

  const soldKg = batch.totalKg - batch.availableKg;
  const revenue = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <>
      <PageHeader
        title={batch.title}
        description={`${batch.cropName} · ${batch.district} · Harvest ${formatDate(batch.harvestDate)}`}
        action={
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            My Batches
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Orders" value={orders.length} icon={Tractor} tone="green" />
        <StatsCard
          label="Total Kg Sold"
          value={`${soldKg.toLocaleString()} kg`}
          icon={Scale}
          tone="blue"
        />
        <StatsCard
          label="Kg Left"
          value={`${batch.availableKg.toLocaleString()} kg`}
          icon={Receipt}
          tone="amber"
          hint={`of ${batch.totalKg.toLocaleString()} kg total`}
        />
        <StatsCard label="Revenue" value={formatBdt(revenue)} icon={Wallet} tone="purple" />
      </div>

      <div className="mt-6">
        {orders.length === 0 ? (
          <EmptyState
            title="No orders for this batch yet"
            description="When buyers pre-order this harvest, they will appear here."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Delivery</th>
                    <th className="px-4 py-3">Kg</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{order.buyerName}</p>
                        <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{order.buyerPhone}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        <p>{order.deliveryDistrict}</p>
                        <p className="max-w-44 truncate text-xs">{order.deliveryAddress}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{order.quantityKg} kg</td>
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {formatBdt(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3">
                        <PaymentBadge paymentStatus={order.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 md:hidden">
              {orders.map((order) => (
                <div key={order._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{order.buyerName}</p>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.quantityKg} kg · {formatBdt(order.totalAmount)}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.buyerPhone} · {order.deliveryDistrict}
                  </p>
                  <p className="text-xs text-muted-foreground">{order.deliveryAddress}</p>
                  <div className="mt-2">
                    <PaymentBadge paymentStatus={order.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
