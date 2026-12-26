import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";

const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const MONGODB_DB = process.env.MONGODB_DB ?? "kishihaat";

const useTransactions = (() => {
  const override = process.env.MONGODB_TRANSACTIONS;
  if (override === "true") return true;
  if (override === "false") return false;
  return !/^mongodb:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(MONGODB_URI);
})();

const passwordPolicy = (): BetterAuthPlugin => ({
  id: "password-policy",
  hooks: {
    before: [
      {
        matcher: (ctx: any) => ctx.path === "/sign-up/email",
        handler: createAuthMiddleware(async (ctx: any) => {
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

const trustedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://kishihaat-client.vercel.app",
  ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
];

type AuthCache = {
  client: MongoClient | null;
  auth: ReturnType<typeof betterAuth> | null;
};

const globalForAuth = globalThis as unknown as { __krishiAuth?: AuthCache };
const cache: AuthCache = (globalForAuth.__krishiAuth ??= {
  client: null,
  auth: null,
});

function createAuth() {
  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    maxPoolSize: 5,
    minPoolSize: 0,
  });

  const reset = () => {
    cache.client = null;
    cache.auth = null;
  };
  client.on("topologyClosed", reset);
  client.on("close", reset);

  const db = client.db(MONGODB_DB);

  const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? "https://kishihaat-client.vercel.app",
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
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
        role: { type: "string", defaultValue: "user", input: false },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        isVerified: { type: "boolean", defaultValue: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user: any) => ({
            data: {
              ...user,
              role: user.role === "operator" ? "operator" : "user",
              isVerified: false,
            },
          }),
        },
      },
    },
    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
        httpOnly: true,
      },
    },
    plugins: [passwordPolicy(), nextCookies()],
  });

  cache.client = client;
  cache.auth = auth;
  return auth;
}

export function getAuth() {
  if (cache.auth) return cache.auth;
  return createAuth();
}

export const auth = getAuth();