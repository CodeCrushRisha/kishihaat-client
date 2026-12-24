"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, Eye, Pencil, Trash2, Truck, X } from "lucide-react";
import { toast } from "sonner";
import type { Batch, Crop, Order } from "@/lib/types";
import {
  deleteBatch,
  setBatchStatus,
  updateBatch,
} from "@/lib/actions/batches";
import { formatBdt, formatDate } from "@/lib/format";
import { BatchForm } from "@/components/operator/batch-form";
import { ConfirmButton } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button, cnButton } from "@/components/ui/button";

const CONFIRMED_STATUSES = ["confirmed", "dispatched", "delivered"];

export function BatchesTable({
  batches,
  orders,
  crops,
  operator,
}: {
  batches: Batch[];
  orders: Order[];
  crops: Crop[];
  operator: { name: string; email: string; farmName: string | null };
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Batch | null>(null);

  const batchesWithConfirmedOrders = new Set(
    orders
      .filter((order) => CONFIRMED_STATUSES.includes(order.status))
      .map((order) => order.batchId),
  );

  async function run(
    action: () => Promise<{ ok: true } | { ok: false; error: string }>,
    success: string,
  ) {
    const result = await action();
    if (result.ok) toast.success(success);
    else toast.error(result.error);
    return result.ok;
  }

  if (batches.length === 0) {
    return (
      <EmptyState
        title="No batches yet"
        description="Create your first harvest batch and it will appear here for buyers to pre-order."
        action={
          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex h-10 items-center rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800"
          >
            Add Batch
          </Link>
        }
      />
    );
  }

  const actions = (batch: Batch) => {
    const soldKg = batch.totalKg - batch.availableKg;
    const canEdit = batch.status === "open";
    const hasConfirmed = batchesWithConfirmedOrders.has(batch._id);

    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <Link
          href={`/dashboard/operator/my-batches/${batch._id}`}
          title="View Orders"
          className={cnButton("outline", "sm")}
        >
          <Eye className="size-3.5" aria-hidden />
          Orders
        </Link>

        {canEdit && (
          <button
            type="button"
            title="Edit batch"
            onClick={() => setEditing(batch)}
            className={cnButton("ghost", "sm", "border border-border")}
          >
            <Pencil className="size-3.5" aria-hidden />
            Edit
          </button>
        )}

        {batch.status === "open" && (
          <button
            type="button"
            title="Mark dispatched"
            onClick={() =>
              run(
                () => setBatchStatus(batch._id, "dispatched"),
                "Batch marked as dispatched — its confirmed orders followed.",
              )
            }
            className={cnButton("primary", "sm")}
          >
            <Truck className="size-3.5" aria-hidden />
            Dispatch
          </button>
        )}

        {batch.status === "dispatched" && (
          <button
            type="button"
            title="Mark delivered"
            onClick={() =>
              run(
                () => setBatchStatus(batch._id, "delivered"),
                "Batch marked as delivered.",
              )
            }
            className={cnButton("primary", "sm")}
          >
            <Truck className="size-3.5" aria-hidden />
            Deliver
          </button>
        )}

        {batch.status === "open" && (
          <ConfirmButton
            title="Cancel this batch?"
            message="The batch will be closed for good. Every confirmed order becomes Cancelled with payment status Refund Pending."
            confirmLabel="Cancel batch"
            onConfirm={() =>
              run(
                () => setBatchStatus(batch._id, "cancelled"),
                "Batch cancelled. Paid orders are now refund pending.",
              )
            }
          >
            <Ban className="size-3.5" aria-hidden />
            Cancel
          </ConfirmButton>
        )}

        {!hasConfirmed && (
          <ConfirmButton
            title="Delete this batch?"
            message={`“${batch.title}” will be permanently removed. This cannot be undone.`}
            confirmLabel="Delete"
            onConfirm={() =>
              run(() => deleteBatch(batch._id), "Batch deleted.")
            }
          >
            <Trash2 className="size-3.5" aria-hidden />
          </ConfirmButton>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <th className="px-4 py-3">Batch</th>
              <th className="px-4 py-3">Harvest</th>
              <th className="px-4 py-3">Sold / Total</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {batches.map((batch) => (
              <tr key={batch._id} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={batch.image || "/images/batches/default.svg"}
                      alt={batch.cropName}
                      className="size-11 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="max-w-56 truncate font-medium text-foreground">
                        {batch.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{batch.cropName}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(batch.harvestDate)}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {batch.totalKg - batch.availableKg} / {batch.totalKg} kg
                </td>
                <td className="px-4 py-3 font-semibold text-foreground">
                  {formatBdt(batch.pricePerKg)}/kg
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={batch.status} kind="batch" />
                </td>
                <td className="px-4 py-3">{actions(batch)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 lg:hidden">
        {batches.map((batch) => (
          <div key={batch._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={batch.image || "/images/batches/default.svg"}
                alt={batch.cropName}
                className="size-12 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">{batch.title}</p>
                <p className="text-xs text-muted-foreground">
                  {batch.cropName} · Harvest {formatDate(batch.harvestDate)}
                </p>
              </div>
              <StatusBadge status={batch.status} kind="batch" />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {batch.totalKg - batch.availableKg} / {batch.totalKg} kg sold ·{" "}
              <span className="font-semibold text-foreground">
                {formatBdt(batch.pricePerKg)}/kg
              </span>
            </p>
            <div className="mt-3">{actions(batch)}</div>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-black/50 p-4 py-10"
          onClick={() => setEditing(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit batch"
        >
          <div
            className="mx-auto w-full max-w-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Edit batch</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <BatchForm
              crops={crops}
              operator={operator}
              initial={editing}
              submit={(values) => updateBatch(editing._id, values)}
              onSuccess={() => {
                setEditing(null);
                router.refresh();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
