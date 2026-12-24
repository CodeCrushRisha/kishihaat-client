/**
 * Client-side helper for the KrishiHaat Express server's AI endpoints.
 * The Google Gemini API key lives only on that server — never here.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export type ChatMessage = { role: "user" | "assistant"; content: string };

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  let data: Record<string, unknown> | null = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (typeof data?.error === "string" && data.error) ||
      "The AI request failed. Please try again.";
    throw new Error(message);
  }

  return data as T;
}

/** Harvest Assistant chatbot. */
export async function sendChatMessage(
  messages: ChatMessage[],
): Promise<string> {
  const data = await postJson<{ reply?: string }>("/api/ai/chat", { messages });
  if (!data.reply) throw new Error("The assistant returned an empty reply.");
  return data.reply;
}

/** AI batch description writer (Add Batch page). */
export async function writeBatchDescription(input: {
  crop: string;
  district: string;
  quality?: string;
  keywords?: string;
}): Promise<string> {
  const data = await postJson<{ description?: string }>(
    "/api/ai/description",
    input,
  );
  if (!data.description) throw new Error("No description was generated.");
  return data.description;
}
