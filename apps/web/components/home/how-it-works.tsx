"use client";

import { motion } from "framer-motion";
import { CreditCard, Scale, Search, Truck } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";

const STEPS = [
  {
    icon: Search,
    title: "Choose a Harvest",
    text: "Browse open batches from verified farmer groups — every crop shows its district, harvest date and price per kg.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    text: "Pick exactly how many kilos you need. A live price summary shows kg × price + delivery charge = total.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Complete the payment through SSLCommerz — bKash, Nagad, card or bank transfer, all protected.",
  },
  {
    icon: Truck,
    title: "Get It Delivered",
    text: "Once the harvest is picked, your order is dispatched and delivered fresh to your door.",
  },
];

/** "How KrishiHaat Works" — 4 animated steps. */
export function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
      <SectionHeading
        eyebrow="How it works"
        title="How KrishiHaat Works"
        description="From the field to your kitchen in four simple steps."
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: index * 0.1, ease: "easeOut" }}
            className="relative rounded-xl border border-border bg-card p-6 shadow-sm"
          >
            <span className="absolute top-4 right-4 text-4xl font-bold text-green-700/15">
              {index + 1}
            </span>
            <span className="flex size-11 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950">
              <step.icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {step.text}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
