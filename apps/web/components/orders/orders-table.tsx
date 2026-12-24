"use client";

import { useState } from "react";
import { toast } from "sonner";
import { cancelOrder } from "@/lib/actions/orders";
import type { Order } from "@/lib/types";
import { formatBdt, formatDate } from "@/lib/format";
import { ConfirmButton } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PaymentBadge, StatusBadge } from "@/components/ui/status-badge";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

function OrderThumb({ order }: { order: Order }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={order.image || "/images/batches/default.svg"}
      alt={order.cropName}
      className="size-11 shrink-0 rounded-lg object-cover"
    />
  );
}

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState("all");
  const filtered =
    filter === "all" ? orders : orders.filter((order) => order.status === filter);

  async function handleCancel(order: Order) {
    const result = await cancelOrder(order._id);
    if (result.ok) toast.success("Your order has been cancelled.");
    else toast.error(result.error);
    return result.ok;
  }

  const cancelAction = (order: Order) =>
    order.status === "pending" && order.paymentStatus === "unpaid" ? (
      <ConfirmButton
        title="Cancel this order?"
        message={`You are about to cancel your pre-order of ${order.quantityKg} kg from “${order.batchTitle}”. This cannot be undone.`}
        confirmLabel="Cancel order"
        onConfirm={() => handleCancel(order)}
      >
        Cancel
      </ConfirmButton>
    ) : null;

  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        description="Browse the open harvest batches and place your first pre-order."
        action={
          <a
            href="/batches"
            className="inline-flex h-10 items-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
          >
            Browse Harvests
          </a>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter orders" />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching orders"
          description="There are no orders with this status."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Kg</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Harvest</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <OrderThumb order={order} />
                        <div className="min-w-0">
                          <p className="max-w-52 truncate font-medium text-foreground">
                            {order.batchTitle}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.farmName || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{order.quantityKg} kg</td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {formatBdt(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.harvestDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3">
                      <PaymentBadge paymentStatus={order.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">{cancelAction(order)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((order) => (
              <div key={order._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <OrderThumb order={order} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{order.batchTitle}</p>
                    <p className="truncate text-xs text-muted-foreground">{order.farmName || "—"}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Quantity</dt>
                    <dd className="font-medium">{order.quantityKg} kg</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Total</dt>
                    <dd className="font-semibold">{formatBdt(order.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Harvest date</dt>
                    <dd>{formatDate(order.harvestDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Payment</dt>
                    <dd>
                      <PaymentBadge paymentStatus={order.paymentStatus} />
                    </dd>
                  </div>
                </dl>
                {cancelAction(order) && (
                  <div className="mt-3 flex justify-end">{cancelAction(order)}</div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
