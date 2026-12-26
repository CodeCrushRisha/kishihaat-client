"use server";

import { revalidatePath } from "next/cache";
import { apiSend } from "@/lib/api";
import { getSessionUser, type SessionUser } from "@/lib/session";
import { updateUserVerification } from "@/lib/users";

type ActionResult = { ok: true } | { ok: false; error: string };

async function requireAdmin(): Promise<{ error: string } | { user: SessionUser }> {
  const user = await getSessionUser();
  if (!user) return { error: "Your session expired. Please log in again." };
  if (user.role !== "admin") return { error: "Only admins can do that." };
  return { user };
}

/** Verify or unverify an operator account. */
export async function setUserVerified(
  userId: string,
  verified: boolean,
): Promise<ActionResult> {
  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };

  const result = await updateUserVerification(userId, verified);
  if (!result.ok) return result;

  revalidatePath("/dashboard/admin/users");
  revalidatePath("/dashboard/admin");
  return { ok: true };
}
