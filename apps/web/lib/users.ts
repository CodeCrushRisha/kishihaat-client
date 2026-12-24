import { ObjectId } from "mongodb";
import { getUsersDb } from "@/lib/users-db";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "user" | "operator" | "admin";
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  isVerified: boolean;
  createdAt: string | null;
};

const asString = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

function normalize(doc: Record<string, unknown>): DbUser {
  const rawRole = typeof doc.role === "string" ? doc.role : "user";
  return {
    id: String(doc._id),
    name: typeof doc.name === "string" ? doc.name : "",
    email: typeof doc.email === "string" ? doc.email : "",
    image: asString(doc.image),
    role: rawRole === "operator" || rawRole === "admin" ? rawRole : "user",
    phone: asString(doc.phone),
    district: asString(doc.district),
    address: asString(doc.address),
    farmName: asString(doc.farmName),
    isVerified: doc.isVerified === true,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string).toISOString() : null,
  };
}

/** Every account (admin: Manage Users page), newest first. */
export async function getAllUsers(): Promise<DbUser[]> {
  try {
    const db = await getUsersDb();
    const docs = await db
      .collection("user")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map((doc) => normalize(doc as Record<string, unknown>));
  } catch {
    return [];
  }
}

/** Admin overview counters — MongoDB aggregation ($match/$group/$sum). */
export async function getUserStats(): Promise<{
  totalUsers: number;
  totalOperators: number;
  pendingVerifications: number;
}> {
  try {
    const db = await getUsersDb();
    const [row] = await db
      .collection("user")
      .aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            totalOperators: {
              $sum: { $cond: [{ $eq: ["$role", "operator"] }, 1, 0] },
            },
            pendingVerifications: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$role", "operator"] },
                      { $ne: ["$isVerified", true] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray();

    return {
      totalUsers: row?.totalUsers ?? 0,
      totalOperators: row?.totalOperators ?? 0,
      pendingVerifications: row?.pendingVerifications ?? 0,
    };
  } catch {
    return { totalUsers: 0, totalOperators: 0, pendingVerifications: 0 };
  }
}

/** Admin: verify / unverify an operator. */
export async function updateUserVerification(
  userId: string,
  verified: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!ObjectId.isValid(userId)) return { ok: false, error: "Invalid user." };
  try {
    const db = await getUsersDb();
    const result = await db
      .collection("user")
      .updateOne({ _id: new ObjectId(userId) }, { $set: { isVerified: verified } });

    if (result.matchedCount === 0) {
      return { ok: false, error: "User not found." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update the user. Please try again." };
  }
}
