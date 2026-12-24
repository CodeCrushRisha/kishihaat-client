"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { DbUser } from "@/lib/users";
import { setUserVerified } from "@/lib/actions/admin";
import { formatDate } from "@/lib/format";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { RoleBadge } from "@/components/ui/status-badge";
import { cnButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@workspace/ui/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

function UserPhoto({ user }: { user: DbUser }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className="size-9 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white">
      {initials || "?"}
    </span>
  );
}

export function UsersTable({ users }: { users: DbUser[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all" ? users : users.filter((user) => user.role === filter);

  async function toggleVerification(user: DbUser) {
    const result = await setUserVerified(user.id, !user.isVerified);
    if (result.ok) {
      toast.success(
        user.isVerified
          ? `${user.name} is no longer verified.`
          : `${user.name} is now a verified operator.`,
      );
      router.refresh();
    } else {
      toast.error(result.error);
    }
  }

  if (users.length === 0) {
    return <EmptyState title="No users yet" description="Registered accounts will appear here." />;
  }

  return (
    <div className="space-y-4">
      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter users" />

      {filtered.length === 0 ? (
        <EmptyState title="No matching users" description="No accounts match this role." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <UserPhoto user={user} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{user.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.district || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {user.role === "operator" ? (
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            user.isVerified
                              ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
                          )}
                        >
                          {user.isVerified ? "Verified" : "Pending"}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {user.role === "operator" ? (
                        <button
                          type="button"
                          onClick={() => toggleVerification(user)}
                          className={cnButton(user.isVerified ? "outline" : "primary", "sm")}
                        >
                          {user.isVerified ? "Unverify" : "Verify"}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((user) => (
              <div key={user.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <UserPhoto user={user} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">District</dt>
                    <dd>{user.district || "—"}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Joined</dt>
                    <dd>{formatDate(user.createdAt)}</dd>
                  </div>
                  {user.role === "operator" && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Verification</dt>
                      <dd>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            user.isVerified
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-800",
                          )}
                        >
                          {user.isVerified ? "Verified" : "Pending"}
                        </span>
                      </dd>
                    </div>
                  )}
                </dl>
                {user.role === "operator" && (
                  <button
                    type="button"
                    onClick={() => toggleVerification(user)}
                    className={cnButton(user.isVerified ? "outline" : "primary", "sm", "mt-3 w-full")}
                  >
                    {user.isVerified ? "Unverify Operator" : "Verify Operator"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
