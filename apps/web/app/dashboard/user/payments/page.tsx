import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBdt, formatDateTime } from "@/lib/format";
import { getPaymentsByEmail } from "@/lib/orders";
import { requireRole } from "@/lib/session";
import { cn } from "@workspace/ui/lib/utils";

export const metadata = { title: "Payment History — KrishiHaat" };

const TONES = {
  VALID: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  CANCELLED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

function RecordBadge({ status }: { status: "VALID" | "FAILED" | "CANCELLED" }) {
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

export default async function UserPaymentsPage() {
  const user = await requireRole("user", "/dashboard/user");
  const payments = await getPaymentsByEmail("buyerEmail", user.email);

  return (
    <>
      <PageHeader
        title="Payment History"
        description="Every transaction you have made — valid, failed or cancelled."
      />

      {payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Your SSLCommerz transactions will appear here after your first pre-order."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">Crop / Batch</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {payment.cropName || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {formatBdt(payment.amount)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {payment.tranId}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {payment.cardType || "—"}
                    </td>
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
            {payments.map((payment) => (
              <div key={payment._id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-foreground">{payment.cropName || "—"}</p>
                  <RecordBadge status={payment.status} />
                </div>
                <p className="mt-1 text-lg font-bold text-foreground">
                  {formatBdt(payment.amount)}
                </p>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="font-mono text-xs">{payment.tranId}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Method</dt>
                    <dd>{payment.cardType || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd>{formatDateTime(payment.createdAt)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
