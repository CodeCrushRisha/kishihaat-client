import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";

const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const client = new MongoClient(MONGODB_URI);
const db = client.db(process.env.MONGODB_DB ?? "kishihaat");

/**
 * The Mongo adapter wraps multi-document writes in a transaction, but a
 * standalone `mongod` (the local default) rejects them with
 * "Transaction numbers are only allowed on a replica set member or mongos".
 *
 * Localhost URIs therefore run without transactions; anything else (Atlas,
 * a replica set) keeps them. Set MONGODB_TRANSACTIONS=true|false to override.
 */
const useTransactions = (() => {
  const override = process.env.MONGODB_TRANSACTIONS;
  if (override === "true") return true;
  if (override === "false") return false;
  return !/^mongodb:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(MONGODB_URI);
})();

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
  // Registered only when credentials exist — otherwise better-auth logs a
  // "missing clientId or clientSecret" warning on every request. The login
  // form still shows its "not configured yet" toast in that case.
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        },
      }
    : {}),
  database: mongodbAdapter(db, { client, transaction: useTransactions }),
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
