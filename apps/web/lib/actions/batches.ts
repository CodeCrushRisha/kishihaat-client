"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api";
import { getBatchById, getCrops } from "@/lib/batches";
import { getSessionUser, type SessionUser } from "@/lib/session";

export type BatchFormValues = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

type ActionResult = { ok: true } | { ok: false; error: string };

async function requireOperator(): Promise<{ error: string } | { user: SessionUser }> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Please log in again." };
  if (user.role !== "operator") return { error: "Only operators can manage batches." };
  return { user };
}

/** Server-side validation: future harvest date, all numbers positive. */
function validate(values: BatchFormValues): string | null {
  if (!values.cropId) return "Please choose a crop.";
  if (!values.title.trim()) return "Please enter a batch title.";
  if (!values.district) return "Please choose a district.";
  if (!values.harvestDate) return "Please choose a harvest date.";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(values.harvestDate) <= today) {
    return "Harvest date must be a future date.";
  }
  if (!Number.isFinite(values.totalKg) || values.totalKg <= 0) {
    return "Total kg must be a positive number.";
  }
  if (!Number.isFinite(values.pricePerKg) || values.pricePerKg <= 0) {
    return "Price per kg must be a positive number.";
  }
  if (!Number.isFinite(values.minOrderKg) || values.minOrderKg < 1) {
    return "Minimum order must be at least 1 kg.";
  }
  if (!Number.isFinite(values.deliveryCharge) || values.deliveryCharge < 0) {
    return "Delivery charge cannot be negative.";
  }
  return null;
}

export async function createBatch(values: BatchFormValues): Promise<ActionResult> {
  const gate = await requireOperator();
  if ("error" in gate) return { ok: false, error: gate.error };
  const user = gate.user;

  if (!user.isVerified) {
    return {
      ok: false,
      error: "Your account is waiting for admin verification. You can create batches after you are verified.",
    };
  }

  const validationError = validate(values);
  if (validationError) return { ok: false, error: validationError };

  // Only crops from the active master list can be used.
  const crops = await getCrops(true);
  const crop = crops.find((item) => item._id === values.cropId);
  if (!crop) return { ok: false, error: "This crop is inactive or no longer exists." };

  const result = await apiSend<{ batch: unknown }>("/api/batches", "POST", {
    ...values,
    operatorEmail: user.email,
    operatorName: user.name,
    farmName: user.farmName ?? "",
  });

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/operator");
  revalidatePath("/dashboard/operator/my-batches");
  revalidatePath("/batches");
  return { ok: true };
}

export async function updateBatch(
  batchId: string,
  values: BatchFormValues,
): Promise<ActionResult> {
  const gate = await requireOperator();
  if ("error" in gate) return { ok: false, error: gate.error };
  const user = gate.user;

  const batch = await getBatchById(batchId);
  if (!batch) return { ok: false, error: "Batch not found." };
  if (batch.operatorEmail !== user.email) {
    return { ok: false, error: "You can only edit your own batches." };
  }
  if (batch.status !== "open") {
    return { ok: false, error: "Only open batches can be edited." };
  }

  const validationError = validate(values);
  if (validationError) return { ok: false, error: validationError };

  const soldKg = batch.totalKg - batch.availableKg;
  if (values.totalKg < soldKg) {
    return { ok: false, error: "totalKg cannot be lower than the kg already sold." };
  }

  const crops = await getCrops(true);
  const crop = crops.find((item) => item._id === values.cropId);
  if (!crop) return { ok: false, error: "This crop is inactive or no longer exists." };

  const result = await apiSend<{ batch: unknown }>(
    `/api/batches/${encodeURIComponent(batchId)}`,
    "PUT",
    values,
  );

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/operator/my-batches");
  revalidatePath(`/dashboard/operator/my-batches/${batchId}`);
  revalidatePath("/batches");
  return { ok: true };
}

export async function deleteBatch(batchId: string): Promise<ActionResult> {
  const gate = await requireOperator();
  if ("error" in gate) return { ok: false, error: gate.error };
  const user = gate.user;

  const batch = await getBatchById(batchId);
  if (!batch) return { ok: false, error: "Batch not found." };
  if (batch.operatorEmail !== user.email && user.role !== "admin") {
    return { ok: false, error: "You can only delete your own batches." };
  }

  const result = await apiSend<{ success: boolean }>(
    `/api/batches/${encodeURIComponent(batchId)}`,
    "DELETE",
  );

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/operator/my-batches");
  revalidatePath("/dashboard/operator");
  revalidatePath("/batches");
  return { ok: true };
}

/** open → dispatched → delivered, or open → cancelled (paid orders → refund pending). */
export async function setBatchStatus(
  batchId: string,
  status: "dispatched" | "delivered" | "cancelled",
): Promise<ActionResult> {
  const gate = await requireOperator();
  if ("error" in gate) return { ok: false, error: gate.error };
  const user = gate.user;

  const batch = await getBatchById(batchId);
  if (!batch) return { ok: false, error: "Batch not found." };
  if (batch.operatorEmail !== user.email) {
    return { ok: false, error: "You can only manage your own batches." };
  }

  const result = await apiSend<{ batch: unknown; updatedOrders: number }>(
    `/api/batches/${encodeURIComponent(batchId)}/status`,
    "PUT",
    { status, operatorEmail: user.email },
  );

  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/operator");
  revalidatePath("/dashboard/operator/my-batches");
  revalidatePath(`/dashboard/operator/my-batches/${batchId}`);
  revalidatePath("/batches");
  return { ok: true };
}
