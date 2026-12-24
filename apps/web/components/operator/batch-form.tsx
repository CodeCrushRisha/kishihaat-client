"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { Batch, Crop } from "@/lib/types";
import type { BatchFormValues } from "@/lib/actions/batches";
import { writeBatchDescription } from "@/lib/ai";
import { DISTRICTS } from "@/lib/districts";
import { Button, SubmitButton } from "@/components/ui/button";
import { cn } from "@workspace/ui/lib/utils";

const inputClass =
  "w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700 disabled:opacity-60";

const textareaClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700";

type Values = BatchFormValues;
type Errors = Partial<Record<keyof Values, string>>;

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function Field({
  label,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Create / edit a harvest batch (shared by Add Batch and the edit modal).
 * Client validation runs first; the server action validates again.
 */
export function BatchForm({
  crops,
  operator,
  initial,
  submit,
  onSuccess,
}: {
  crops: Crop[];
  operator: { name: string; email: string; farmName: string | null };
  initial?: Batch | null;
  submit: (values: Values) => Promise<{ ok: true } | { ok: false; error: string }>;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [aiPending, setAiPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [values, setValues] = useState<Values>(() =>
    initial
      ? {
          cropId: initial.cropId,
          title: initial.title,
          description: initial.description,
          image: initial.image,
          district: initial.district,
          harvestDate: initial.harvestDate.slice(0, 10),
          totalKg: initial.totalKg,
          pricePerKg: initial.pricePerKg,
          minOrderKg: initial.minOrderKg,
          deliveryCharge: initial.deliveryCharge,
        }
      : {
          cropId: "",
          title: "",
          description: "",
          image: "",
          district: "",
          harvestDate: "",
          totalKg: 0,
          pricePerKg: 0,
          minOrderKg: 1,
          deliveryCharge: 0,
        },
  );

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Errors = {};
    if (!values.cropId) next.cropId = "Please choose a crop.";
    if (!values.title.trim()) next.title = "Please enter a batch title.";
    if (!values.district) next.district = "Please choose a district.";
    if (!values.harvestDate) {
      next.harvestDate = "Please choose a harvest date.";
    } else if (new Date(values.harvestDate) <= new Date(new Date().toDateString())) {
      next.harvestDate = "Harvest date must be in the future.";
    }
    if (!(values.totalKg > 0)) next.totalKg = "Enter a positive number.";
    if (!(values.pricePerKg > 0)) next.pricePerKg = "Enter a positive number.";
    if (!(values.minOrderKg >= 1)) next.minOrderKg = "Minimum order is 1 kg.";
    if (!(values.deliveryCharge >= 0)) next.deliveryCharge = "Cannot be negative.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    startTransition(async () => {
      const result = await submit(values);
      if (result.ok) {
        toast.success(
          initial
            ? "Batch updated successfully."
            : "Batch created — it is now open for pre-orders.",
        );
        if (onSuccess) {
          onSuccess();
        } else {
          router.push("/dashboard/operator/my-batches");
          router.refresh();
        }
      } else {
        toast.error(result.error);
      }
    });
  }

  async function handleAiDescription() {
    const crop = crops.find((item) => item._id === values.cropId);
    if (!crop || !values.district) {
      toast.error("Choose a crop and district first, then ask the AI to write it.");
      return;
    }
    setAiPending(true);
    try {
      const description = await writeBatchDescription({
        crop: crop.name,
        district: values.district,
        keywords: values.title || undefined,
      });
      setValues((current) => ({ ...current, description }));
      toast.success("AI description generated — feel free to edit it.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The AI request failed.",
      );
    } finally {
      setAiPending(false);
    }
  }

  const selectedCrop = crops.find((item) => item._id === values.cropId);

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Crop" required error={errors.cropId} className="sm:col-span-2">
          <select
            value={values.cropId}
            onChange={(event) => set("cropId", event.target.value)}
            className={inputClass}
          >
            <option value="">Choose an active crop…</option>
            {crops.map((crop) => (
              <option key={crop._id} value={crop._id}>
                {crop.name} — {crop.category}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Batch title" required error={errors.title} className="sm:col-span-2">
          <input
            type="text"
            value={values.title}
            onChange={(event) => set("title", event.target.value)}
            placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
            className={inputClass}
          />
        </Field>

        <Field
          label="Description"
          className="sm:col-span-2"
          hint="Describe the farm, quality and packing — or let the AI write it for you."
        >
          <div className="space-y-2">
            <textarea
              rows={4}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Fresh Himsagar mangoes grown without chemicals…"
              className={textareaClass}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAiDescription}
              disabled={aiPending}
            >
              {aiPending ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Sparkles className="size-3.5" aria-hidden />
              )}
              {aiPending ? "Writing…" : "Write with AI"}
            </Button>
          </div>
        </Field>

        <Field label="Image URL" hint="Optional — a nice photo of the crop.">
          <input
            type="url"
            value={values.image}
            onChange={(event) => set("image", event.target.value)}
            placeholder="https://…/mango.jpg"
            className={inputClass}
          />
        </Field>

        <Field label="District" required error={errors.district}>
          <select
            value={values.district}
            onChange={(event) => set("district", event.target.value)}
            className={inputClass}
          >
            <option value="">Choose a district…</option>
            {DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Harvest date" required error={errors.harvestDate}>
          <input
            type="date"
            value={values.harvestDate}
            min={tomorrow()}
            onChange={(event) => set("harvestDate", event.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Total kg" required error={errors.totalKg}>
          <input
            type="number"
            min={1}
            step="1"
            value={values.totalKg || ""}
            onChange={(event) => set("totalKg", Number(event.target.value))}
            placeholder="2000"
            className={inputClass}
          />
        </Field>

        <Field label="Price per kg (BDT)" required error={errors.pricePerKg}>
          <input
            type="number"
            min={1}
            step="1"
            value={values.pricePerKg || ""}
            onChange={(event) => set("pricePerKg", Number(event.target.value))}
            placeholder="120"
            className={inputClass}
          />
        </Field>

        <Field label="Minimum order (kg)" required error={errors.minOrderKg}>
          <input
            type="number"
            min={1}
            step="1"
            value={values.minOrderKg || ""}
            onChange={(event) => set("minOrderKg", Number(event.target.value))}
            placeholder="10"
            className={inputClass}
          />
        </Field>

        <Field
          label="Delivery charge (BDT)"
          required
          error={errors.deliveryCharge}
          hint="Flat charge per order."
        >
          <input
            type="number"
            min={0}
            step="1"
            value={values.deliveryCharge || ""}
            onChange={(event) => set("deliveryCharge", Number(event.target.value))}
            placeholder="80"
            className={inputClass}
          />
        </Field>

        {/* Read-only operator info from the session */}
        <div className="rounded-lg border border-border bg-muted/50 p-4 sm:col-span-2">
          <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            From your profile (read-only)
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Operator name</label>
              <input readOnly value={operator.name} className={cn(inputClass, "bg-muted")} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Email</label>
              <input readOnly value={operator.email} className={cn(inputClass, "bg-muted")} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Farm / group name</label>
              <input
                readOnly
                value={operator.farmName || "—"}
                className={cn(inputClass, "bg-muted")}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          size="md"
          className="border border-border"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <SubmitButton size="md" disabled={pending}>
          {initial ? "Save Changes" : "Create Batch"}
        </SubmitButton>
      </div>

      {selectedCrop && (
        <p className="mt-3 text-right text-xs text-muted-foreground">
          Batch will be created for <span className="font-medium">{selectedCrop.name}</span> with
          status <span className="font-medium">open</span>.
        </p>
      )}
    </form>
  );
}
