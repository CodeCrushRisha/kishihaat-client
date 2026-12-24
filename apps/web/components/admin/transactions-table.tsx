"use client";

import { useState } from "react";
import type { Payment } from "@/lib/types";
import { formatBdt, formatDateTime } from "@/lib/format";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@workspace/ui/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const TONES = {
  VALID: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  CANCELLED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

function RecordBadge({ status }: { status: Payment["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        TONES[status],
      )}
    >
      {status}
    </span>
  );
}

/** Admin: every SSLCommerz transaction with a status filter. */
export function TransactionsTable({ payments }: { payments: Payment[] }) {
  const [filter, setFilter] = useState("all");
  const filtered =
    filter === "all" ? payments : payments.filter((payment) => payment.status === filter);

  if (payments.length === 0) {
    return (
      <EmptyState
        title="No transactions yet"
        description="SSLCommerz payments (valid, failed and cancelled) will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter transactions" />

      {filtered.length === 0 ? (
        <EmptyState title="No matching transactions" description="No records with this status." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((payment) => (
                  <tr key={payment._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {payment.tranId}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{payment.buyerEmail || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {payment.operatorEmail || "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {payment.cropName || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {formatBdt(payment.amount)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{payment.cardType || "—"}</td>
                    <td className="px-4 py-3">
                      <RecordBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDateTime(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((payment) => (
              <div key={payment._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs text-muted-foreground">{payment.tranId}</p>
                  <RecordBadge status={payment.status} />
                </div>
                <p className="mt-1 font-semibold text-foreground">
                  {formatBdt(payment.amount)} · {payment.cropName || "—"}
                </p>
                <p className="text-sm text-muted-foreground">{payment.buyerEmail || "—"}</p>
                <p className="text-xs text-muted-foreground">
                  {payment.operatorEmail || "—"} · {payment.cardType || "—"} ·{" "}
                  {formatDateTime(payment.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
