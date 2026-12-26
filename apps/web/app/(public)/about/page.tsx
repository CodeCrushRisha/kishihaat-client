import {
  BadgeCheck,
  Handshake,
  Leaf,
  LockKeyhole,
  Sprout,
  Tractor,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { ButtonLink } from "@/components/ui/button";

export const metadata = {
  title: "About — KrishiHaat",
  description:
    "KrishiHaat is a Bangladeshi farm-to-home platform where buyers pre-order upcoming harvests directly from verified farmer groups.",
};

const VALUES = [
  {
    icon: Handshake,
    title: "No middlemen",
    text: "Farmers set their own price per kilo and keep the margin that used to go to layers of wholesalers.",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "Every farmer group is reviewed by our admin team before it can post a single harvest batch.",
  },
  {
    icon: Wallet,
    title: "Secure payments",
    text: "All payments run through SSLCommerz — bKash, Nagad, cards and bank transfers, verified server-side.",
  },
  {
    icon: Truck,
    title: "Harvest-day delivery",
    text: "Orders are dispatched the moment the crop is picked and delivered fresh to your door.",
  },
];

const TIMELINE = [
  {
    step: "2026",
    title: "A simple idea",
    text: "City buyers were paying three times what the farmer earned. KrishiHaat was built to close that gap with pre-orders.",
  },
  {
    step: "Today",
    title: "64 districts, one marketplace",
    text: "Verified farmer groups post open batches; buyers reserve kilos before the harvest and pay only through a secure gateway.",
  },
  {
    step: "Next",
    title: "AI-assisted farming",
    text: "Our Gemini-powered assistant helps buyers choose harvests and helps operators write listings that sell.",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-green-50 to-background dark:from-green-950/40">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 md:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100 px-4 py-1.5 text-sm font-semibold text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300">
            <Leaf className="size-4" aria-hidden />
            Farm-to-home, the honest way
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            We connect the field
            <span className="text-green-700"> straight to your kitchen</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            KrishiHaat is a Bangladeshi pre-order platform for fresh harvests.
            Buyers reserve the exact kilos they need before the crop is picked,
            farmer groups sell their whole harvest at a fair price, and everyone
            skips the middlemen.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/batches" size="lg">
              Browse Harvests
            </ButtonLink>
            <ButtonLink href="/register" variant="outline" size="lg">
              Sell Your Harvest
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
        <SectionHeading
          eyebrow="Why KrishiHaat"
          title="Built on trust, not on middlemen"
          description="Four promises that shape every batch, order and payment on the platform."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <div
              key={value.title}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="flex size-11 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950">
                <value.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How the platform works for each side */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-20">
          <div>
            <span className="flex size-11 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950">
              <Users className="size-5" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
              For buyers
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Browse open batches with real harvest dates, districts and
                prices per kilo.
              </li>
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Pre-order the exact kilos you need — a live summary shows
                kg × price + delivery before you pay.
              </li>
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Pay through SSLCommerz and follow your order from confirmed to
                dispatched to delivered.
              </li>
            </ul>
          </div>
          <div>
            <span className="flex size-11 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950">
              <Tractor className="size-5" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
              For farmer groups
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Register as an operator and get verified by our admin team.
              </li>
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Post harvest batches with an AI-assisted description, your farm
                name and your district.
              </li>
              <li className="flex gap-2.5">
                <Sprout className="mt-0.5 size-4 shrink-0 text-green-700" aria-hidden />
                Get paid before you pick — stock is only sold through verified
                payments, never before.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
        <SectionHeading eyebrow="Our story" title="From an idea to 64 districts" />
        <ol className="mt-10 space-y-8">
          {TIMELINE.map((item) => (
            <li key={item.step} className="flex gap-4">
              <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-green-700 text-sm font-bold text-white">
                {item.step === "2026" ? "1" : item.step === "Today" ? "2" : "3"}
              </span>
              <div>
                <p className="text-sm font-semibold text-green-700">{item.step}</p>
                <h3 className="text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-2xl bg-green-700 px-6 py-12 text-center shadow-lg sm:px-12">
          <LockKeyhole className="mx-auto size-8 text-green-200" aria-hidden />
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white">
            Ready to taste the difference?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-green-100">
            Pre-order this season&apos;s harvest today — or list your own and get
            paid before the first basket is picked.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/batches"
              size="lg"
              className="bg-white text-green-800 hover:bg-green-50"
            >
              Browse Harvests
            </ButtonLink>
            <ButtonLink
              href="/register"
              size="lg"
              className="border border-green-400 bg-transparent text-white hover:bg-green-800"
            >
              Get Started
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
