import { apiGet } from "@/lib/api";
import type { ChartPoint } from "@/lib/types";

/** Statistics built with MongoDB aggregation on the Express server. */

export type UserStats = {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  totalSpent: number;
  chart: ChartPoint[];
};

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  soldKg: number;
  revenue: number;
  chart: ChartPoint[];
};

export type OperatorOrderStats = {
  totalOrders: number;
  buyers: number;
  paidRevenue: number;
  chart: ChartPoint[];
};

export type AdminBatchStats = {
  totalBatches: number;
  openBatches: number;
  totalKg: number;
  soldKg: number;
  chart: ChartPoint[];
};

export type AdminOrderStats = {
  totalOrders: number;
  paidOrders: number;
  revenue: number;
  chart: ChartPoint[];
};

const empty = <T,>(value: T): T => value;

export async function getUserStats(buyerEmail: string): Promise<UserStats> {
  return apiGet<UserStats>(
    `/api/orders/stats?buyerEmail=${encodeURIComponent(buyerEmail)}`,
    empty({
      totalOrders: 0,
      pendingOrders: 0,
      confirmedOrders: 0,
      totalSpent: 0,
      chart: [],
    }),
  );
}

export async function getOperatorStats(operatorEmail: string): Promise<OperatorStats> {
  return apiGet<OperatorStats>(
    `/api/batches/stats?operatorEmail=${encodeURIComponent(operatorEmail)}`,
    empty({ totalBatches: 0, openBatches: 0, soldKg: 0, revenue: 0, chart: [] }),
  );
}

export async function getOperatorOrderStats(
  operatorEmail: string,
): Promise<OperatorOrderStats> {
  return apiGet<OperatorOrderStats>(
    `/api/orders/operator-stats?operatorEmail=${encodeURIComponent(operatorEmail)}`,
    empty({ totalOrders: 0, buyers: 0, paidRevenue: 0, chart: [] }),
  );
}

export async function getAdminBatchStats(): Promise<AdminBatchStats> {
  return apiGet<AdminBatchStats>(
    "/api/batches/admin-stats",
    empty({ totalBatches: 0, openBatches: 0, totalKg: 0, soldKg: 0, chart: [] }),
  );
}

export async function getAdminOrderStats(): Promise<AdminOrderStats> {
  return apiGet<AdminOrderStats>(
    "/api/orders/admin-stats",
    empty({ totalOrders: 0, paidOrders: 0, revenue: 0, chart: [] }),
  );
}
