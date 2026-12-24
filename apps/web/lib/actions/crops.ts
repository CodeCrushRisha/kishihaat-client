"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api";
import { getSessionUser } from "@/lib/session";

export type CropFormValues = {
  name: string;
  category: string;
  season: string;
  image: string;
  description: string;
};

type ActionResult = { ok: true } | { ok: false; error: string };

async function requireAdmin(): Promise<{ error: string } | Record<string, never>> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Please log in again." };
  if (user.role !== "admin") return { error: "Only admins can manage crops." };
  return {};
}

function validate(values: CropFormValues): string | null {
  if (!values.name.trim()) return "Please enter a crop name.";
  if (!values.category) return "Please choose a category.";
  return null;
}

export async function createCrop(values: CropFormValues): Promise<ActionResult> {
  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };

  const validationError = validate(values);
  if (validationError) return { ok: false, error: validationError };

  const result = await apiSend<{ crop: unknown }>("/api/crops", "POST", values);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/admin/crops");
  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { ok: true };
}

export async function updateCrop(
  cropId: string,
  values: CropFormValues & { isActive?: boolean },
): Promise<ActionResult> {
  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };

  const validationError = validate(values);
  if (validationError) return { ok: false, error: validationError };

  const result = await apiSend<{ crop: unknown }>(
    `/api/crops/${encodeURIComponent(cropId)}`,
    "PUT",
    values,
  );
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/admin/crops");
  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteCrop(cropId: string): Promise<ActionResult> {
  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };

  const result = await apiSend<{ success: boolean }>(
    `/api/crops/${encodeURIComponent(cropId)}`,
    "DELETE",
  );
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/dashboard/admin/crops");
  revalidatePath("/dashboard/admin");
  revalidatePath("/");
  return { ok: true };
}
