import Link from "next/link";
import { Sprout } from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";

/** The KrishiHaat logo — identical style and size everywhere it appears. */
export function Logo({
  href = "/",
  className,
  textClassName,
}: {
  href?: string;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Link href={href} className={cn("flex shrink-0 items-center gap-2", className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-green-700 text-white shadow-sm">
        <Sprout className="size-5" aria-hidden />
      </span>
      <span
        className={cn(
          "text-xl font-bold tracking-tight text-foreground",
          textClassName,
        )}
      >
        Krishi<span className="text-green-700">Haat</span>
      </span>
    </Link>
  );
}
