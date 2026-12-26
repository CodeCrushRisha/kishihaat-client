"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import type { Batch } from "@/lib/types";
import { BatchCard } from "@/components/batch-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 6;

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "harvest", label: "Soonest harvest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "available", label: "Most available" },
] as const;

type SortKey = (typeof SORTS)[number]["value"];

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700";

/**
 * Challenge Part: search + crop/district/sort filters + pagination over the
 * open harvest batches. Everything runs client-side over the fetched list.
 */
export function BatchExplorer({
  batches,
  crops,
  districts,
}: {
  batches: Batch[];
  crops: string[];
  districts: string[];
}) {
  const [search, setSearch] = useState("");
  const [crop, setCrop] = useState("all");
  const [district, setDistrict] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = batches.filter((batch) => {
      if (crop !== "all" && batch.cropName !== crop) return false;
      if (district !== "all" && batch.district !== district) return false;
      if (
        query &&
        !batch.title.toLowerCase().includes(query) &&
        !batch.cropName.toLowerCase().includes(query) &&
        !batch.farmName.toLowerCase().includes(query) &&
        !batch.district.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "harvest":
          return +new Date(a.harvestDate) - +new Date(b.harvestDate);
        case "price-asc":
          return a.pricePerKg - b.pricePerKg;
        case "price-desc":
          return b.pricePerKg - a.pricePerKg;
        case "available":
          return b.availableKg - a.availableKg;
        default:
          return +new Date(b.createdAt) - +new Date(a.createdAt);
      }
    });

    return list;
  }, [batches, search, crop, district, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const hasFilters =
    search.trim() !== "" || crop !== "all" || district !== "all" || sort !== "newest";

  function reset() {
    setSearch("");
    setCrop("all");
    setDistrict("all");
    setSort("newest");
    setPage(1);
  }

  return (
    <div>
      {/* Filters */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search title, crop, farm or district…"
              aria-label="Search harvest batches"
              className={cnInput(inputClass, "pl-9")}
            />
          </div>

          <select
            value={crop}
            onChange={(event) => {
              setCrop(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by crop"
            className={inputClass}
          >
            <option value="all">All crops</option>
            {crops.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(event) => {
              setDistrict(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by district"
            className={inputClass}
          >
            <option value="all">All districts</option>
            {districts.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as SortKey);
              setPage(1);
            }}
            aria-label="Sort batches"
            className={inputClass}
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <SlidersHorizontal className="size-4" aria-hidden />
            {filtered.length} batch{filtered.length === 1 ? "" : "es"} found
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={reset}
              className="font-medium text-green-700 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {visible.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No batches match your filters"
          description="Try a different search term, crop or district — or clear the filters to see everything."
          action={
            <Button variant="outline" size="md" onClick={reset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((batch, index) => (
            <BatchCard key={batch._id} batch={batch} index={index} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          className="mt-10 flex items-center justify-center gap-2"
          aria-label="Pagination"
        >
          <Button
            variant="outline"
            size="md"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
            Prev
          </Button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                aria-current={number === currentPage ? "page" : undefined}
                className={
                  number === currentPage
                    ? "flex size-10 items-center justify-center rounded-lg bg-green-700 text-sm font-semibold text-white"
                    : "flex size-10 items-center justify-center rounded-lg border border-border text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                }
              >
                {number}
              </button>
            ),
          )}

          <Button
            variant="outline"
            size="md"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </nav>
      )}
    </div>
  );
}

function cnInput(base: string, extra: string) {
  return `${base} ${extra}`;
}
