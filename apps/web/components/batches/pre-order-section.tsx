"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { CalendarDays, MapPin, Phone, Scale, ShoppingCart, Sprout, Truck, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { Batch } from "@/lib/types";
import type { SessionUser } from "@/lib/session";
import { DISTRICTS } from "@/lib/districts";
import { createPreOrder } from "@/lib/actions/orders";
import { formatBdt, formatDate } from "@/lib/format";
import { Button, SubmitButton } from "@/components/ui/button";

const inputClass =
  "w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700";

type Reason = { blocked: true; message: string } | { blocked: false };

/**
 * Why (or why not) this batch can be pre-ordered right now:
 * sold out, not open, harvest already passed, or only-buyers rule.
 */
function availability(batch: Batch): Reason {
  if (batch.status === "cancelled") {
    return { blocked: true, message: "This batch has been cancelled." };
  }
  if (batch.status === "dispatched") {
    return { blocked: true, message: "This harvest is already on its way — pre-ordering is closed." };
  }
  if (batch.status === "delivered") {
    return { blocked: true, message: "This harvest has already been delivered." };
  }
  if (batch.availableKg <= 0) {
    return { blocked: true, message: "Sold out — every kilo is reserved." };
  }
  const harvest = new Date(batch.harvestDate);
  if (!Number.isNaN(harvest.getTime()) && harvest.getTime() < Date.now()) {
    return { blocked: true, message: "The harvest date has passed — ordering is closed." };
  }
  return { blocked: false };
}

/**
 * Pre-order panel on the batch details page.
 * - logged out  → link to /login?next=...
 * - operator/admin → disabled + "Only buyers can place orders."
 * - live summary: kg × price + delivery = total
 */
export function PreOrderSection({
  batch,
  user,
}: {
  batch: Batch;
  user: SessionUser | null;
}) {
  const [pending, startTransition] = useTransition();
  const [quantity, setQuantity] = useState(batch.minOrderKg);
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [error, setError] = useState<string | null>(null);

  const gate = availability(batch);
  const notBuyer = !!user && user.role !== "user";
  const canOrder = !gate.blocked && !!user && !notBuyer;

  const summary = useMemo(() => {
    const kg = Number.isFinite(quantity) ? quantity : 0;
    const subtotal = kg * batch.pricePerKg;
    return { kg, subtotal, total: subtotal + batch.deliveryCharge };
  }, [quantity, batch.pricePerKg, batch.deliveryCharge]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const kg = Number(quantity);
    if (!Number.isInteger(kg) || kg < 1) {
      setError("Quantity must be a whole number of kilos.");
      return;
    }
    if (kg < batch.minOrderKg) {
      setError(`Minimum order is ${batch.minOrderKg} kg for this batch.`);
      return;
    }
    if (kg > batch.availableKg) {
      setError(`Only ${batch.availableKg} kg is still available.`);
      return;
    }
    if (!phone.trim()) {
      setError("Phone number is required for delivery coordination.");
      return;
    }
    if (!district) {
      setError("Please choose a delivery district.");
      return;
    }
    if (!address.trim()) {
      setError("Please enter a delivery address.");
      return;
    }

    startTransition(async () => {
      const result = await createPreOrder({
        batchId: batch._id,
        buyerPhone: phone.trim(),
        deliveryDistrict: district,
        deliveryAddress: address.trim(),
        quantityKg: kg,
      });

      if (result.ok) {
        // Hand off to SSLCommerz — full page navigation to the gateway.
        window.location.href = result.url;
        return;
      }
      toast.error(result.error);
      setError(result.error);
    });
  }

  // ---- Blocked / not-a-buyer states -------------------------------------
  if (notBuyer || (user && gate.blocked)) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {notBuyer ? "Only buyers can place orders." : "Pre-ordering is closed"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {notBuyer
                ? "Operator and admin accounts cannot pre-order — switch to a buyer account."
                : gate.blocked
                  ? gate.message
                  : "Pre-ordering is closed."}
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <Scale className="size-4 shrink-0" aria-hidden />
            Minimum order: {batch.minOrderKg} kg
          </p>
          <p className="flex items-center gap-2">
            <Truck className="size-4 shrink-0" aria-hidden />
            Delivery charge: {formatBdt(batch.deliveryCharge)} per order
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    const next = `/batches/${batch._id}`;
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
          <ShoppingCart className="size-5" aria-hidden />
        </span>
        <h3 className="mt-3 text-base font-semibold text-foreground">
          {gate.blocked ? "Pre-ordering is closed" : "Log in to pre-order"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {gate.blocked
            ? gate.message
            : `Reserve your kilos from “${batch.title}” — it takes a minute.`}
        </p>
        {!gate.blocked && (
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <Button
              size="md"
              onClick={() => {
                window.location.href = `/login?next=${encodeURIComponent(next)}`;
              }}
            >
              Log in to order
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                window.location.href = `/register?next=${encodeURIComponent(next)}`;
              }}
            >
              Create account
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ---- The actual pre-order form ----------------------------------------
  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">Place your pre-order</h3>
        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
          {batch.availableKg} kg left
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {/* Read-only buyer info */}
        <div className="grid gap-3 rounded-lg border border-border bg-muted/50 p-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Name</p>
            <p className="truncate font-medium">{user.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="truncate font-medium">{user.email}</p>
          </div>
        </div>

        <div>
          <label htmlFor="po-phone" className="mb-1.5 block text-sm font-medium text-foreground">
            Phone *
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="po-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01712345678"
              inputMode="tel"
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="po-district" className="mb-1.5 block text-sm font-medium text-foreground">
            Delivery district *
          </label>
          <select
            id="po-district"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            className={inputClass}
          >
            <option value="">Choose a district…</option>
            {DISTRICTS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="po-address" className="mb-1.5 block text-sm font-medium text-foreground">
            Delivery address *
          </label>
          <input
            id="po-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="House, road, area, city"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="po-qty" className="mb-1.5 block text-sm font-medium text-foreground">
            Quantity (kg) *
          </label>
          <input
            id="po-qty"
            type="number"
            min={batch.minOrderKg}
            max={batch.availableKg}
            step={1}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Min {batch.minOrderKg} kg · max {batch.availableKg} kg
          </p>
        </div>

        {/* Live price summary */}
        <div className="space-y-1.5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm dark:border-green-900 dark:bg-green-950/40">
          <div className="flex justify-between text-muted-foreground">
            <span>
              {summary.kg} kg × {formatBdt(batch.pricePerKg)}
            </span>
            <span>{formatBdt(summary.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Delivery charge</span>
            <span>{formatBdt(batch.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between border-t border-green-200 pt-1.5 font-semibold text-foreground dark:border-green-900">
            <span>Total</span>
            <span className="text-green-700">{formatBdt(summary.total)}</span>
          </div>
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-red-600">
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
            {error}
          </p>
        )}

        <SubmitButton size="lg" className="w-full" disabled={pending || !canOrder}>
          {pending ? "Redirecting to payment…" : "Pre-order Now"}
        </SubmitButton>
        <p className="text-center text-xs text-muted-foreground">
          You will pay securely via SSLCommerz. Stock is only reserved after the
          payment is verified.
        </p>
      </div>
    </form>
  );
}
