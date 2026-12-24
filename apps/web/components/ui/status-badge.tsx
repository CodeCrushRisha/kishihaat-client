import { cn } from "@workspace/ui/lib/utils";
import type { BatchStatus, OrderStatus } from "@/lib/types";

type Tone = "green" | "amber" | "blue" | "red" | "slate" | "purple";

const TONES: Record<Tone, string> = {
  green: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  blue: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  red: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  purple: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
};

const BATCH_TONES: Record<BatchStatus, { label: string; tone: Tone }> = {
  open: { label: "Open", tone: "green" },
  dispatched: { label: "Dispatched", tone: "blue" },
  delivered: { label: "Delivered", tone: "purple" },
  cancelled: { label: "Cancelled", tone: "red" },
};

const ORDER_TONES: Record<OrderStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "amber" },
  confirmed: { label: "Confirmed", tone: "green" },
  dispatched: { label: "Dispatched", tone: "blue" },
  delivered: { label: "Delivered", tone: "purple" },
  cancelled: { label: "Cancelled", tone: "slate" },
  refund_pending: { label: "Refund Pending", tone: "red" },
};

/** Consistent status badge colours across every dashboard. */
export function StatusBadge({
  status,
  kind = "order",
  className,
}: {
  status: BatchStatus | OrderStatus;
  kind?: "batch" | "order";
  className?: string;
}) {
  const config =
    kind === "batch"
      ? BATCH_TONES[status as BatchStatus]
      : ORDER_TONES[status as OrderStatus];
  if (!config) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        TONES[config.tone],
        className,
      )}
    >
      {config.label}
    </span>
  );
}

export function PaymentBadge({
  paymentStatus,
  className,
}: {
  paymentStatus: "unpaid" | "paid" | "failed" | "refund_pending";
  className?: string;
}) {
  const tone =
    paymentStatus === "paid"
      ? TONES.green
      : paymentStatus === "failed"
        ? TONES.red
        : paymentStatus === "refund_pending"
          ? TONES.purple
          : TONES.amber;
  const label =
    paymentStatus === "paid"
      ? "Paid"
      : paymentStatus === "failed"
        ? "Failed"
        : paymentStatus === "refund_pending"
          ? "Refund Pending"
          : "Unpaid";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tone,
        className,
      )}
    >
      {label}
    </span>
  );
}

export function RoleBadge({ role, className }: { role: "user" | "operator" | "admin"; className?: string }) {
  const tone = role === "admin" ? TONES.purple : role === "operator" ? TONES.amber : TONES.blue;
  const label = role === "admin" ? "Admin" : role === "operator" ? "Operator" : "User";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tone,
        className,
      )}
    >
      {label}
    </span>
  );
}
