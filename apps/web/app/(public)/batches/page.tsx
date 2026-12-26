import { BatchExplorer } from "@/components/batches/batch-explorer";
import { SectionHeading } from "@/components/section-heading";
import { getAllOpenBatches, getCrops } from "@/lib/batches";
import { apiGet } from "@/lib/api";

export const metadata = {
  title: "Harvest Batches — KrishiHaat",
  description:
    "Browse every open harvest batch on KrishiHaat — search, filter by crop and district, sort by price or harvest date and pre-order by the kilo.",
};

export default async function BatchesPage() {
  const [batches, crops] = await Promise.all([
    getAllOpenBatches(),
    getCrops(false),
  ]);

  const cropNames = Array.from(
    new Set(batches.map((batch) => batch.cropName).filter(Boolean)),
  ).sort();

  const districts = Array.from(
    new Set(batches.map((batch) => batch.district).filter(Boolean)),
  ).sort();

  // Districts used by any batch on the platform (fallback to all 64 names
  // present in the seed data when the API is unreachable).
  const allDistricts =
    districts.length > 0
      ? districts
      : await apiGet<string[]>("/api/batches/districts", []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
      <SectionHeading
        eyebrow="Pre-order now"
        title="Harvest Batches"
        description="Every batch below is open for pre-order. Reserve your kilos today and pay only through SSLCommerz — the farmer harvests, we deliver."
      />

      <div className="mt-10">
        <BatchExplorer
          batches={batches}
          crops={cropNames}
          districts={districts.length > 0 ? districts : allDistricts}
        />
      </div>
    </div>
  );
}
