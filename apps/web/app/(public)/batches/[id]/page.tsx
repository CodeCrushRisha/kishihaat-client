import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Sprout, Tractor, Truck } from "lucide-react";
import { getBatchById } from "@/lib/batches";
import { getSessionUser } from "@/lib/session";
import { formatBdt, formatDate } from "@/lib/format";
import { PreOrderSection } from "@/components/batches/pre-order-section";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { ButtonLink } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = await getBatchById(id);
  return {
    title: batch ? `${batch.title} — KrishiHaat` : "Harvest Batch — KrishiHaat",
    description: batch
      ? `Pre-order ${batch.title} from ${batch.farmName} in ${batch.district}.`
      : "Harvest batch details.",
  };
}

export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const batch = await getBatchById(id);
  if (!batch) notFound();

  const user = await getSessionUser();

  const soldKg = Math.max(batch.totalKg - batch.availableKg, 0);
  const percent =
    batch.totalKg > 0
      ? Math.min(Math.round((soldKg / batch.totalKg) * 100), 100)
      : 0;

  const facts = [
    {
      icon: MapPin,
      label: "District",
      value: batch.district,
    },
    {
      icon: CalendarDays,
      label: "Harvest date",
      value: formatDate(batch.harvestDate),
    },
    {
      icon: Sprout,
      label: "Crop",
      value: `${batch.cropName} · ${batch.category}`,
    },
    {
      icon: Truck,
      label: "Delivery charge",
      value: `${formatBdt(batch.deliveryCharge)} per order`,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-green-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All harvest batches
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main column */}
        <div>
          <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={batch.image || "/images/batches/default.svg"}
              alt={batch.cropName}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-4 left-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold backdrop-blur">
              {batch.category}
            </span>
            <span className="absolute top-4 right-4">
              <StatusBadge status={batch.status} kind="batch" />
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {batch.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Sprout className="size-4 text-green-700" aria-hidden />
              {batch.cropName} · {batch.category}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-green-700" aria-hidden />
              {batch.district}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 text-green-700" aria-hidden />
              Harvest {formatDate(batch.harvestDate)}
            </span>
          </div>

          {batch.description && (
            <p className="mt-5 leading-relaxed text-muted-foreground">
              {batch.description}
            </p>
          )}

          {/* Availability progress */}
          <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="font-semibold text-foreground">
                {batch.availableKg.toLocaleString()} kg available
              </p>
              <p className="text-muted-foreground">
                {soldKg.toLocaleString()} / {batch.totalKg.toLocaleString()} kg reserved ({percent}%)
              </p>
            </div>
            <div
              className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reserved percentage"
            >
              <div
                className="h-full rounded-full bg-green-600 transition-all"
                style={{ width: `${Math.max(percent, 2)}%` }}
              />
            </div>
          </div>

          {/* Facts */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950">
                  <fact.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{fact.label}</p>
                  <p className="truncate text-sm font-semibold text-foreground">
                    {fact.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Operator summary */}
          <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              <Tractor className="size-4 text-green-700" aria-hidden />
              Sold by
            </h2>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-base font-semibold text-foreground">
                  {batch.farmName || "KrishiHaat partner farm"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {batch.operatorName} · {batch.district}
                </p>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                Verified operator
              </span>
            </div>
          </div>
        </div>

        {/* Sidebar: price + pre-order */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Price per kg</p>
            <p className="text-4xl font-bold tracking-tight text-green-700">
              {formatBdt(batch.pricePerKg)}
              <span className="text-base font-medium text-muted-foreground">/kg</span>
            </p>
            <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm text-muted-foreground">
              <p className="flex justify-between gap-2">
                <span>Minimum order</span>
                <span className="font-medium text-foreground">
                  {batch.minOrderKg} kg
                </span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Available</span>
                <span className="font-medium text-foreground">
                  {batch.availableKg} kg
                </span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Harvest</span>
                <span className="font-medium text-foreground">
                  {formatDate(batch.harvestDate)}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4">
            <PreOrderSection batch={batch} user={user} />
          </div>

          {!user && (
            <div className="mt-4">
              <EmptyState
                className="py-8"
                title="Need help deciding?"
                description="Ask the KrishiHaat AI Assistant about this crop, season or delivery."
                action={
                  <ButtonLink href="/ai" variant="outline" size="sm">
                    Ask the Assistant
                  </ButtonLink>
                }
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
