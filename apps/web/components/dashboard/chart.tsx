import type { ChartPoint } from "@/lib/types";
import { cn } from "@workspace/ui/lib/utils";

/**
 * Lightweight CSS bar chart fed by MongoDB aggregation results
 * (no chart library needed).
 */
export function BarChart({
  title,
  data,
  unit = "",
  className,
}: {
  title: string;
  data: ChartPoint[];
  unit?: string;
  className?: string;
}) {
  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
    >
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>

      {data.length === 0 ? (
        <p className="mt-6 pb-6 text-center text-sm text-muted-foreground">
          Not enough data yet.
        </p>
      ) : (
        <div className="mt-5 flex h-48 items-end gap-2 sm:gap-3">
          {data.map((point) => (
            <div
              key={point.label}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="truncate text-xs font-medium text-muted-foreground">
                {point.value.toLocaleString()}
                {unit}
              </span>
              <div
                className="w-full rounded-t-md bg-green-600 transition-all hover:bg-green-700"
                style={{
                  height: `${Math.max((point.value / max) * 100, 4)}%`,
                }}
                title={`${point.label}: ${point.value.toLocaleString()}${unit}`}
              />
              <span className="w-full truncate text-center text-xs text-muted-foreground">
                {point.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
