import { PageHeader } from "@/components/dashboard/page-header";
import { CropsTable } from "@/components/admin/crops-table";
import { getCrops } from "@/lib/batches";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Manage Crops — KrishiHaat" };

export default async function AdminCropsPage() {
  await requireRole("admin", "/dashboard/admin");
  const crops = await getCrops(false);

  return (
    <>
      <PageHeader
        title="Manage Crops"
        description="The crop master list — every harvest batch on KrishiHaat must use an active crop."
      />
      <CropsTable crops={crops} />
    </>
  );
}
