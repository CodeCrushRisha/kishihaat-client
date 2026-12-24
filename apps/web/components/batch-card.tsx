"use client";

import { motion } from "framer-motion";
import { CalendarDays, MapPin, Sprout } from "lucide-react";
import type { Batch } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "TBA";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * The single card design used on Home and on the Harvest Batches page.
 * Always equal height and width inside its grid cell.
 */
export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const soldOut = batch.availableKg <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.07, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={batch.image || "/images/batches/default.svg"}
          alt={batch.cropName}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {soldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow">
            Sold Out
          </span>
        )}
        <span className="absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground backdrop-blur">
          {batch.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-foreground">
          {batch.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Sprout className="size-4 shrink-0 text-green-700" aria-hidden />
          {batch.cropName}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {batch.district}
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0" aria-hidden />
            {formatDate(batch.harvestDate)}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="text-xl font-bold text-green-700">
              ৳{batch.pricePerKg}
              <span className="text-sm font-medium text-muted-foreground">/kg</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {batch.availableKg} kg available
            </p>
          </div>
          <p className="line-clamp-1 max-w-[50%] text-right text-xs text-muted-foreground">
            {batch.farmName}
          </p>
        </div>

        <div className="mt-4">
          <ButtonLink
            href={`/batches/${batch._id}`}
            variant="outline"
            size="md"
            className="w-full"
          >
            View Details
          </ButtonLink>
        </div>
      </div>
    </motion.article>
  );
}
