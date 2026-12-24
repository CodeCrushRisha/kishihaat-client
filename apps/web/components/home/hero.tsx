"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sprout } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

/** Hero / banner with entrance animation. */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-green-50 via-background to-background dark:from-green-950/40">
      {/* Decorative floating shapes */}
      <motion.div
        aria-hidden
        className="absolute -top-24 -left-24 size-72 rounded-full bg-green-200/50 blur-3xl dark:bg-green-900/40"
        animate={{ y: [0, 24, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-24 top-24 size-72 rounded-full bg-amber-200/50 blur-3xl dark:bg-amber-900/30"
        animate={{ y: [0, -24, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100 px-4 py-1.5 text-sm font-semibold text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
          >
            <Sprout className="size-4" aria-hidden />
            Fresh from the farm — pre-order season 2027
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl"
          >
            Pre-order This Season&apos;s Harvest,{" "}
            <span className="text-green-700">Straight From the Farmer</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Skip the middlemen. Choose an open harvest batch, pre-order the exact
            kilos you need and pay securely — we deliver it fresh the day it is
            picked.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <ButtonLink href="/batches" size="lg">
              Browse Harvests
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/register" variant="outline" size="lg">
              Sell Your Harvest
            </ButtonLink>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-8 text-sm text-muted-foreground"
          >
            Verified farmer groups · All 64 districts · SSLCommerz secure payment
          </motion.p>
        </div>
      </div>
    </section>
  );
}
