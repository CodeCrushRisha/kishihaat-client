"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Power, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Crop } from "@/lib/types";
import { CROP_CATEGORIES } from "@/lib/crops";
import {
  createCrop,
  deleteCrop,
  updateCrop,
  type CropFormValues,
} from "@/lib/actions/crops";
import { ConfirmButton } from "@/components/ui/confirm-dialog";
import { Button, SubmitButton, cnButton } from "@/components/ui/button";
import { cn } from "@workspace/ui/lib/utils";

const inputClass =
  "w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700";

function CropModal({ crop, onClose }: { crop: Crop | null; onClose: () => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [values, setValues] = useState<CropFormValues>(() => ({
    name: crop?.name ?? "",
    category: crop?.category ?? "",
    season: crop?.season ?? "",
    image: crop?.image ?? "",
    description: crop?.description ?? "",
  }));

  function set<K extends keyof CropFormValues>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!values.name.trim() || !values.category) {
      toast.error("Please enter a name and choose a category.");
      return;
    }
    setPending(true);
    try {
      const result = crop
        ? await updateCrop(crop._id, { ...values, isActive: crop.isActive })
        : await createCrop(values);
      if (result.ok) {
        toast.success(crop ? "Crop updated." : "Crop added to the master list.");
        onClose();
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={crop ? "Edit crop" : "Add crop"}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-border bg-background p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            {crop ? "Edit crop" : "Add a crop"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Name *</label>
            <input
              value={values.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="Himsagar Mango"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Category *</label>
            <select
              value={values.category}
              onChange={(event) => set("category", event.target.value)}
              className={inputClass}
            >
              <option value="">Choose…</option>
              {CROP_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Season</label>
            <input
              value={values.season}
              onChange={(event) => set("season", event.target.value)}
              placeholder="May to July"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Image URL</label>
            <input
              value={values.image}
              onChange={(event) => set("image", event.target.value)}
              placeholder="https://…/mango.jpg"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Description</label>
            <textarea
              rows={3}
              value={values.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Short description of the crop…"
              className={cn(inputClass, "h-auto py-2.5")}
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="ghost" size="md" className="border border-border" onClick={onClose}>
            Cancel
          </Button>
          <SubmitButton size="md" disabled={pending}>
            {crop ? "Save Changes" : "Add Crop"}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}

export function CropsTable({ crops }: { crops: Crop[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Crop | null>(null);

  async function run(
    action: () => Promise<{ ok: true } | { ok: false; error: string }>,
    success: string,
  ) {
    const result = await action();
    if (result.ok) {
      toast.success(success);
      router.refresh();
    } else {
      toast.error(result.error);
    }
    return result.ok;
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button size="md" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden />
          Add Crop
        </Button>
      </div>

      {crops.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          No crops yet. Add the first crop to the master list.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Season</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {crops.map((crop) => (
                <tr key={crop._id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={crop.image || "/images/batches/default.svg"}
                        alt={crop.name}
                        className="size-10 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{crop.name}</p>
                        {crop.description && (
                          <p className="max-w-64 truncate text-xs text-muted-foreground">
                            {crop.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{crop.category}</td>
                  <td className="px-4 py-3 text-muted-foreground">{crop.season || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        crop.isActive
                          ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
                      )}
                    >
                      {crop.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(crop)}
                        className={cnButton("ghost", "sm", "border border-border")}
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          run(
                            () =>
                              updateCrop(crop._id, {
                                name: crop.name,
                                category: crop.category,
                                season: crop.season,
                                image: crop.image,
                                description: crop.description,
                                isActive: !crop.isActive,
                              }),
                            crop.isActive
                              ? "Crop deactivated — it cannot be used for new batches."
                              : "Crop activated.",
                          )
                        }
                        className={cnButton("outline", "sm")}
                      >
                        <Power className="size-3.5" aria-hidden />
                        {crop.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <ConfirmButton
                        title="Delete this crop?"
                        message={`“${crop.name}” will be removed from the master list. If any batch uses it, deletion will be blocked.`}
                        confirmLabel="Delete"
                        onConfirm={() => run(() => deleteCrop(crop._id), "Crop deleted.")}
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                      </ConfirmButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adding && <CropModal crop={null} onClose={() => setAdding(false)} />}
      {editing && <CropModal crop={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
