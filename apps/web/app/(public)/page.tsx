import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BatchCard } from "@/components/batch-card";
import { HowItWorks } from "@/components/home/how-it-works";
import { Hero } from "@/components/home/hero";
import { getCrops, getOpenBatches } from "@/lib/batches";

export const metadata = {
  title: "KrishiHaat — Pre-order the harvest, straight from the farmer",
  description:
    "KrishiHaat is a Bangladeshi farm-to-home platform where buyers pre-order upcoming harvests directly from verified farmer groups and pay securely with SSLCommerz.",
};

export default async function HomePage() {
  const [batches, crops] = await Promise.all([
    getOpenBatches(6),
    getCrops(true),
  ]);

  const seasonalCrops = crops.slice(0, 6);

  return (
    <>
      <Hero />

      {/* Open Harvest Batches */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
        <SectionHeading
          eyebrow="Fresh pre-orders"
          title="Open Harvest Batches"
          description="The latest batches that are open for pre-order right now — reserve your kilos before the harvest."
        />

        {batches.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <BatchCard key={batch._id} batch={batch} index={index} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-10"
            title="No open batches yet"
            description="New harvest batches are added every week. Check back soon or register as an operator to sell your harvest."
            action={
              <ButtonLink href="/register" variant="outline">
                Become an Operator
              </ButtonLink>
            }
          />
        )}

        {batches.length > 0 && (
          <div className="mt-8 text-center">
            <ButtonLink href="/batches" variant="outline" size="lg">
              View All Harvest Batches
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        )}
      </section>

      <div className="border-t border-border bg-muted/30">
        <HowItWorks />
      </div>

      {/* Crops in Season */}
      {seasonalCrops.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="Master crops"
            title="Crops in Season"
            description="The crop list maintained by our admins — every batch on KrishiHaat comes from one of these."
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {seasonalCrops.map((crop) => (
              <Link
                key={crop._id}
                href="/batches"
                className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="aspect-video overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={crop.image || "/images/batches/default.svg"}
                    alt={crop.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-foreground">
                      {crop.name}
                    </h3>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                      {crop.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Season: {crop.season || "year-round"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sell-your-harvest CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-green-700 px-6 py-12 text-center shadow-lg sm:px-12">
          <Sprout
            className="absolute -right-6 -bottom-8 size-40 text-white/10"
            aria-hidden
          />
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Are you a farmer group?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-green-100">
            Register as an Operator, get verified by our admins and start selling
            your harvest directly to city buyers — paid before you even pick it.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/register"
              size="lg"
              className="bg-white text-green-800 hover:bg-green-50"
            >
              Sell Your Harvest
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink
              href="/about"
              size="lg"
              className="border border-green-400 bg-transparent text-white hover:bg-green-800"
            >
              Learn More
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
