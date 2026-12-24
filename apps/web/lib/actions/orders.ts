"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api";
import { getSessionUser } from "@/lib/session";

/**
 * Pre-order submission: the Express server validates the quantity again,
 * recalculates the total, creates the pending order and starts SSLCommerz.
 */
export async function createPreOrder(input: {
  batchId: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
}): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in to place a pre-order." };
  if (user.role !== "user") {
    return { ok: false, error: "Only buyers can place orders." };
  }

  const result = await apiSend<{ paymentUrl: string }>("/api/orders", "POST", {
    batchId: input.batchId,
    buyerName: user.name,
    buyerEmail: user.email,
    buyerPhone: input.buyerPhone,
    deliveryDistrict: input.deliveryDistrict,
    deliveryAddress: input.deliveryAddress,
    quantityKg: input.quantityKg,
  });

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/batches");
  return { ok: true, url: result.data.paymentUrl };
}

/** Cancel your own unpaid pending order (restores nothing — stock only drops on payment). */
export async function cancelOrder(
  orderId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in again." };

  const result = await apiSend<{ order: unknown }>(
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    "PUT",
    { buyerEmail: user.email },
  );

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/user/orders");
  revalidatePath("/dashboard/user");
  return { ok: true };
}
