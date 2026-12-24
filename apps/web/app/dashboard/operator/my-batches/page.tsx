import { PageHeader } from "@/components/dashboard/page-header";
import { BatchesTable } from "@/components/operator/batches-table";
import { ButtonLink } from "@/components/ui/button";
import { getBatchesByOperator, getCrops } from "@/lib/batches";
import { getOrdersByOperator } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export const metadata = { title: "My Batches — KrishiHaat" };

export default async function MyBatchesPage() {
  const user = await requireRole("operator", "/dashboard/operator");

  const [batches, orders, crops] = await Promise.all([
    getBatchesByOperator(user.email),
    getOrdersByOperator(user.email),
    getCrops(false),
  ]);

  return (
    <>
      <PageHeader
        title="My Batches"
        description="Edit open batches, move them through their lifecycle and follow their orders."
        action={
          <ButtonLink href="/dashboard/operator/add-batch" size="md">
            Add Batch
          </ButtonLink>
        }
      />
      <BatchesTable
        batches={batches}
        orders={orders}
        crops={crops}
        operator={{
          name: user.name,
          email: user.email,
          farmName: user.farmName,
        }}
      />
    </>
  );
}
