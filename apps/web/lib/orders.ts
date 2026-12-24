import { apiGet } from "@/lib/api";
import type { Order, Payment } from "@/lib/types";

export async function getOrderByTranId(tranId: string): Promise<Order | null> {
  if (!tranId) return null;
  return apiGet<Order | null>(
    `/api/orders/tran/${encodeURIComponent(tranId)}`,
    null,
  );
}

/** A buyer sees only their own orders. */
export async function getOrdersByBuyer(buyerEmail: string): Promise<Order[]> {
  return apiGet<Order[]>(
    `/api/orders?buyerEmail=${encodeURIComponent(buyerEmail)}`,
    [],
  );
}

/** An operator sees only orders of their own batches. */
export async function getOrdersByOperator(operatorEmail: string): Promise<Order[]> {
  return apiGet<Order[]>(
    `/api/orders?operatorEmail=${encodeURIComponent(operatorEmail)}`,
    [],
  );
}

export async function getOrdersByBatch(batchId: string): Promise<Order[]> {
  return apiGet<Order[]>(`/api/orders?batchId=${encodeURIComponent(batchId)}`, []);
}

/** Admin: all orders, newest first. */
export async function getAllOrders(): Promise<Order[]> {
  return apiGet<Order[]>("/api/orders", []);
}

/** Payment history records (valid, failed or cancelled). */
export async function getPaymentsByEmail(
  key: "buyerEmail" | "operatorEmail",
  email: string,
): Promise<Payment[]> {
  return apiGet<Payment[]>(
    `/api/payments?${key}=${encodeURIComponent(email)}`,
    [],
  );
}

/** Admin: every transaction record. */
export async function getAllPayments(): Promise<Payment[]> {
  return apiGet<Payment[]>("/api/payments", []);
}
