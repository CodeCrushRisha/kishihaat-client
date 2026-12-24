import { PageHeader } from "@/components/dashboard/page-header";
import { AdminBatchesTable } from "@/components/admin/batches-table";
import { getAllBatches } from "@/lib/batches";
import { requireRole } from "@/lib/session";

export const metadata = { title: "All Batches — KrishiHaat" };

export default async function AdminBatchesPage() {
  await requireRole("admin", "/dashboard/admin");
  const batches = await getAllBatches();

  return (
    <>
      <PageHeader
        title="All Batches"
        description="Every harvest batch on the platform, read-only."
      />
      <AdminBatchesTable batches={batches} />
    </>
  );
}
