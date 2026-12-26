import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "https://kishihaat-client.vercel.app",
  fetchOptions: {
    credentials: "include",
  },
});