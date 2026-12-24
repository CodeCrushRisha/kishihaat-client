/**
 * Tiny server-side HTTP client for the KrishiHaat Express API.
 * All domain data (crops, batches, orders, payments, stats) comes from there.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** GET a JSON list/object; returns `fallback` whenever the API is unreachable. */
export async function apiGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** Send JSON and receive either the parsed body or a friendly error message. */
export async function apiSend<T>(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const error =
        data && typeof data.error === "string"
          ? data.error
          : "Something went wrong. Please try again.";
      return { ok: false, error };
    }

    return { ok: true, data: data as T };
  } catch {
    return {
      ok: false,
      error: "Could not reach the KrishiHaat server. Please try again.",
    };
  }
}
