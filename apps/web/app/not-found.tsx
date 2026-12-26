import Link from "next/link";
import { Wheat } from "lucide-react";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";

/** Farm-themed 404 for the whole app. */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-green-50 to-background px-4 py-16 text-center dark:from-green-950/40">
      <Logo />

      <div className="relative mt-10">
        <span className="flex size-24 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950">
          <Wheat className="size-12" aria-hidden />
        </span>
        <span className="absolute -top-3 -right-3 rounded-full bg-green-700 px-3 py-1 text-sm font-bold text-white shadow">
          404
        </span>
      </div>

      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        This field is empty
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        The page you are looking for was harvested away or never planted. Let
        us take you back to the marketplace.
      </p>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/" size="lg">
          Back to Home
        </ButtonLink>
        <ButtonLink href="/batches" variant="outline" size="lg">
          Browse Harvests
        </ButtonLink>
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        Or ask the{" "}
        <Link href="/ai" className="font-medium text-green-700 hover:underline">
          Harvest Assistant
        </Link>{" "}
        what happened to this page.
      </p>
    </div>
  );
}
