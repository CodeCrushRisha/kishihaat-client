import { apiGet } from "@/lib/api";
import type { Batch, Crop } from "@/lib/types";

/** The 6 latest open batches that still have stock (home page section). */
export async function getOpenBatches(limit = 6): Promise<Batch[]> {
  return apiGet<Batch[]>(`/api/batches/open?inStock=1&limit=${limit}`, []);
}

/** Every batch with status "open" (batches page — includes sold-out ones). */
export async function getAllOpenBatches(): Promise<Batch[]> {
  return apiGet<Batch[]>("/api/batches?status=open", []);
}

export async function getBatchById(id: string): Promise<Batch | null> {
  if (!id) return null;
  return apiGet<Batch | null>(`/api/batches/${encodeURIComponent(id)}`, null);
}

export async function getBatchesByOperator(operatorEmail: string): Promise<Batch[]> {
  return apiGet<Batch[]>(
    `/api/batches?operatorEmail=${encodeURIComponent(operatorEmail)}`,
    [],
  );
}

/** Admin: every batch regardless of status. */
export async function getAllBatches(): Promise<Batch[]> {
  return apiGet<Batch[]>("/api/batches", []);
}

/** Crop master data (active crops by default — used by the batch form). */
export async function getCrops(activeOnly = true): Promise<Crop[]> {
  return apiGet<Crop[]>(activeOnly ? "/api/crops?isActive=1" : "/api/crops", []);
}
