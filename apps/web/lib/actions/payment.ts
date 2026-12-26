"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api";
import { getSessionUser } from "@/lib/session";

export type PaymentOutcome =
  | { ok: true; order: { totalAmount: number; batchTitle?: string } }
  | { ok: false; error: string };

/**
 * Payment success page: look the order up by tranId, then hand the gateway's
 * val_id to PUT /api/orders/:id/confirm. The server validates the payment,
 * writes the VALID record and (only now) decrements availableKg.
 */
export async function confirmPayment(
  tranId: string,
  valId: string,
): Promise<PaymentOutcome> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in to see this page." };
  if (user.role !== "user") {
    return { ok: false, error: "Only buyer accounts have payments." };
  }
  if (!tranId) return { ok: false, error: "Missing transaction id." };

  const orderId = await fetchOrder(tranId);
  if (!orderId) {
    return { ok: false, error: "We could not find that order." };
  }

  const result = await apiSend<{ order: unknown }>(
    `/api/orders/${encodeURIComponent(orderId)}/confirm`,
    "PUT",
    { valId },
  );

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/user");
  revalidatePath("/dashboard/user/orders");
  revalidatePath("/dashboard/user/payments");
  revalidatePath("/batches");
  return { ok: true, order: { totalAmount: 0 } };
}

/** Look up an order id by its transaction id (null when not found). */
async function fetchOrder(tranId: string): Promise<string | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
    const res = await fetch(
      `${base}/api/orders/tran/${encodeURIComponent(tranId)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { _id?: string } | null;
    return data?._id ?? null;
  } catch {
    return null;
  }
}

/**
 * Payment fail / cancel pages: write the FAILED or CANCELLED record so the
 * buyer's history stays accurate (stock was never touched).
 */
export async function recordFailedPayment(
  tranId: string,
  status: "FAILED" | "CANCELLED",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in to see this page." };
  if (!tranId) return { ok: false, error: "Missing transaction id." };

  const result = await apiSend<{ success: boolean }>("/api/payment/record", "POST", {
    tranId,
    status,
  });

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/user/payments");
  revalidatePath("/dashboard/user/orders");
  return { ok: true };
}
