import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";

const client = new MongoClient(process.env.MONGODB_URI ?? "mongodb://localhost:27017");
const db = client.db(process.env.MONGODB_DB ?? "kishihaat");

/**
 * Server-side password policy for KrishiHaat:
 * at least 6 characters, with one uppercase and one lowercase letter.
 */
const passwordPolicy = (): BetterAuthPlugin => ({
  id: "password-policy",
  hooks: {
    before: [
      {
        matcher: (ctx) => ctx.path === "/sign-up/email",
        handler: createAuthMiddleware(async (ctx) => {
          const password = ctx.body?.password;
          if (typeof password !== "string") return;
          if (password.length < 6) {
            throw new APIError("BAD_REQUEST", {
              message: "Password must be at least 6 characters long.",
            });
          }
          if (!/[A-Z]/.test(password)) {
            throw new APIError("BAD_REQUEST", {
              message: "Password must contain at least one uppercase letter.",
            });
          }
          if (!/[a-z]/.test(password)) {
            throw new APIError("BAD_REQUEST", {
              message: "Password must contain at least one lowercase letter.",
            });
          }
        }),
      },
    ],
  },
});

/**
 * Production + dev origins that may talk to this auth instance.
 * Add the deployed domain via BETTER_AUTH_TRUSTED_ORIGINS (comma separated)
 * so cross-origin requests from the live site are accepted.
 */
const trustedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
];

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  database: mongodbAdapter(db, { client }),
  user: {
    additionalFields: {
      // Buyer (user) or Farmer group (operator). Never "admin" from sign-up.
      role: { type: "string", defaultValue: "user" },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      // Only an admin can flip this — never accepted from client input.
      isVerified: { type: "boolean", defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Server-side role check: anything other than "operator" is saved as "user".
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "operator" ? "operator" : "user",
            isVerified: false,
          },
        }),
      },
    },
  },
  plugins: [passwordPolicy(), nextCookies()],
});
