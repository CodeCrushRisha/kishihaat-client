import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { Auth } from "@/lib/auth";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "https://kishihaat-client.vercel.app",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields<Auth>(),
  ],
});