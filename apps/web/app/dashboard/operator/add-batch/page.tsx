import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { BatchForm } from "@/components/operator/batch-form";
import { ButtonLink } from "@/components/ui/button";
import { createBatch } from "@/lib/actions/batches";
import { getCrops } from "@/lib/batches";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Add Batch — KrishiHaat" };

export default async function AddBatchPage() {
  const user = await requireRole("operator", "/dashboard/operator");

  // Blocked until the admin verifies the operator.
  if (!user.isVerified) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-800 dark:bg-amber-950/40">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
            <ShieldAlert className="size-7" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-bold text-foreground">
            Verification required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </p>
          <div className="mt-6">
            <ButtonLink href="/dashboard/operator" variant="outline">
              Back to Overview
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  const crops = await getCrops(true);

  return (
    <>
      <PageHeader
        title="Add a Batch"
        description="Post an upcoming harvest so buyers can pre-order it by the kilo."
        action={
          <Link
            href="/dashboard/operator/my-batches"
            className="text-sm font-medium text-green-700 hover:underline"
          >
            View my batches
          </Link>
        }
      />
      {crops.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No active crops are available yet. Ask an admin to add crops first.
        </div>
      ) : (
        <BatchForm
          crops={crops}
          operator={{
            name: user.name,
            email: user.email,
            farmName: user.farmName,
          }}
          submit={createBatch}
        />
      )}
    </>
  );
}
