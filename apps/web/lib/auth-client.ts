import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { AuthUserFieldsSchema } from "@/lib/types";

// The additional user fields (role, phone, district, …) are declared locally
// in lib/types.ts instead of being inferred from the server auth object —
// this better-auth version erases them from `typeof auth`.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<never, AuthUserFieldsSchema>()],
});
