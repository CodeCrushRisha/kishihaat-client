"use client";

import { useState } from "react";
import type { Batch } from "@/lib/types";
import { formatBdt, formatDate } from "@/lib/format";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

/** Admin: read-only list of every batch on the platform. */
export function AdminBatchesTable({ batches }: { batches: Batch[] }) {
  const [filter, setFilter] = useState("all");
  const filtered =
    filter === "all" ? batches : batches.filter((batch) => batch.status === filter);

  if (batches.length === 0) {
    return (
      <EmptyState
        title="No batches yet"
        description="Batches created by verified operators will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter batches" />

      {filtered.length === 0 ? (
        <EmptyState title="No matching batches" description="No batches with this status." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Harvest</th>
                  <th className="px-4 py-3">Sold / Total</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((batch) => (
                  <tr key={batch._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={batch.image || "/images/batches/default.svg"}
                          alt={batch.cropName}
                          className="size-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="max-w-52 truncate font-medium text-foreground">
                            {batch.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{batch.district}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <p>{batch.operatorName || "—"}</p>
                      <p className="max-w-40 truncate text-xs">{batch.operatorEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{batch.cropName}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((batch) => (
              <div key={batch._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate font-medium text-foreground">{batch.title}</p>
                  <StatusBadge status={batch.status} kind="batch" />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {batch.cropName} · {batch.district} · Harvest {formatDate(batch.harvestDate)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {batch.totalKg - batch.availableKg} / {batch.totalKg} kg sold ·{" "}
                  <span className="font-semibold text-foreground">
                    {formatBdt(batch.pricePerKg)}/kg
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {batch.operatorName} ({batch.operatorEmail})
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
