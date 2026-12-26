"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, TriangleAlert, XCircle, Ban } from "lucide-react";
import { confirmPayment, recordFailedPayment } from "@/lib/actions/payment";
import { ButtonLink } from "@/components/ui/button";

type Phase = "working" | "done" | "error";

/**
 * Shared runner for /payment/success, /payment/fail and /payment/cancel.
 * Runs exactly once on mount (gateway redirects here after the transaction),
 * then renders a friendly result card with links back into the dashboard.
 */
export function PaymentResult({
  outcome,
  tranId,
  valId,
}: {
  outcome: "success" | "fail" | "cancel";
  tranId: string;
  valId: string;
}) {
  const [phase, setPhase] = useState<Phase>("working");
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    startTransition(async () => {
      if (outcome === "success") {
        const result = await confirmPayment(tranId, valId);
        if (result.ok) setPhase("done");
        else {
          setMessage(result.error);
          setPhase("error");
        }
        return;
      }

      const result = await recordFailedPayment(
        tranId,
        outcome === "fail" ? "FAILED" : "CANCELLED",
      );
      if (result.ok) setPhase("done");
      else {
        setMessage(result.error);
        setPhase("error");
      }
    });
  }, [outcome, tranId, valId]);

  const config = {
    success: {
      icon: CheckCircle2,
      iconClass: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
      title: "Payment successful!",
      text: "Your payment was verified and your pre-order is confirmed. The batch is reserved for you — track it from My Orders.",
      primary: { href: "/dashboard/user/orders", label: "View My Orders" },
    },
    fail: {
      icon: XCircle,
      iconClass: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
      title: "Payment failed",
      text: "Your payment could not be completed. No money was captured — you can try again from the batch page.",
      primary: { href: "/batches", label: "Back to Harvests" },
    },
    cancel: {
      icon: Ban,
      iconClass: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
      title: "Payment cancelled",
      text: "You cancelled the payment. Nothing was charged — your order stays unpaid until you complete a payment.",
      primary: { href: "/batches", label: "Back to Harvests" },
    },
  }[outcome];

  const Icon = config.icon;

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 sm:px-6">
      <div className="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        {phase === "working" ? (
          <>
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted">
              <Loader2 className="size-8 animate-spin text-green-700" aria-hidden />
            </span>
            <h1 className="mt-5 text-xl font-bold text-foreground">
              {outcome === "success" ? "Verifying your payment…" : "Recording your transaction…"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Please wait — do not close this page.
            </p>
          </>
        ) : (
          <>
            <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${config.iconClass}`}>
              {phase === "error" ? (
                <TriangleAlert className="size-8" aria-hidden />
              ) : (
                <Icon className="size-8" aria-hidden />
              )}
            </span>

            <h1 className="mt-5 text-2xl font-bold text-foreground">
              {phase === "error" ? "Almost there…" : config.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {phase === "error"
                ? message
                : config.text}
            </p>

            {tranId && (
              <p className="mt-4 inline-block rounded-lg bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground">
                Transaction: {tranId}
              </p>
            )}

            <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
              <ButtonLink href={config.primary.href} size="md">
                {config.primary.label}
              </ButtonLink>
              <ButtonLink href="/" variant="outline" size="md">
                Back to Home
              </ButtonLink>
            </div>

            {phase === "error" && (
              <p className="mt-4 text-xs text-muted-foreground">
                If this keeps happening, contact support with the transaction id
                above.{" "}
                <Link href="/dashboard/user/payments" className="font-medium text-green-700 hover:underline">
                  Payment history
                </Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
