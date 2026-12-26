"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/session";
import { DISTRICTS } from "@/lib/districts";
import { Button, SubmitButton } from "@/components/ui/button";
import { RoleBadge } from "@/components/ui/status-badge";
import { cn } from "@workspace/ui/lib/utils";

const inputClass =
  "w-full h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700 disabled:opacity-60 disabled:bg-muted";

/**
 * Profile editor: name, photo, phone, district, address (+ farm name for
 * operators). Email and role are read-only. Saves through BetterAuth so the
 * navbar and top bar update on refresh without logging out.
 */
export function ProfileForm({ user }: { user: SessionUser }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [values, setValues] = useState({
    name: user.name,
    image: user.image ?? "",
    phone: user.phone ?? "",
    district: user.district ?? "",
    address: user.address ?? "",
    farmName: user.farmName ?? "",
  });

  useEffect(() => {
    setValues({
      name: user.name,
      image: user.image ?? "",
      phone: user.phone ?? "",
      district: user.district ?? "",
      address: user.address ?? "",
      farmName: user.farmName ?? "",
    });
  }, [user]);

  function set(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = "Name is required.";
    if (values.phone && !/^01[3-9]\d{8}$/.test(values.phone.trim())) {
      next.phone = "Enter a valid Bangladeshi number, e.g. 01712345678.";
    }
    if (user.role === "operator" && !values.farmName.trim()) {
      next.farmName = "Farm / group name is required for operators.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    startTransition(async () => {
      const { error } = await authClient.updateUser({
        name: values.name.trim(),
        image: values.image.trim() || undefined,
        phone: values.phone.trim(),
        district: values.district,
        address: values.address.trim(),
        ...(user.role === "operator"
          ? { farmName: values.farmName.trim() }
          : {}),
      });

      if (error) {
        toast.error(error.message || "Could not save your profile.");
        return;
      }

      toast.success("Profile updated.");
      router.refresh();
    });
  }

  const field = (
    key: keyof typeof values,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        value={values[key]}
        onChange={(event) => set(key, event.target.value)}
        className={inputClass}
        {...props}
      />
      {errors[key] && (
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
          <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      {/* Header: photo + read-only identity */}
      <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
        {values.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={values.image}
            alt={user.name}
            className="size-16 rounded-full object-cover ring-2 ring-green-700/30"
          />
        ) : (
          <span className="flex size-16 items-center justify-center rounded-full bg-green-700 text-xl font-bold text-white">
            {user.name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-lg font-semibold text-foreground">
              {user.name}
            </p>
            <RoleBadge role={user.role} />
            {user.role === "operator" && (
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  user.isVerified
                    ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
                )}
              >
                {user.isVerified ? "Verified" : "Pending verification"}
              </span>
            )}
          </div>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">{field("name", "Full name")}</div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Photo URL
          </label>
          <div className="flex gap-2">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
              <Camera className="size-4" aria-hidden />
            </span>
            <input
              value={values.image}
              onChange={(event) => set("image", event.target.value)}
              placeholder="https://…/photo.jpg"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Email
          </label>
          <input value={user.email} readOnly className={cn(inputClass, "bg-muted")} />
          <p className="mt-1 text-xs text-muted-foreground">
            Email cannot be changed.
          </p>
        </div>

        {field("phone", "Phone", {
          placeholder: "01712345678",
          inputMode: "tel",
        })}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            District
          </label>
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
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Role
          </label>
          <input
            value={user.role === "user" ? "User (Buyer)" : user.role === "operator" ? "Operator (Farmer group)" : "Admin"}
            readOnly
            className={cn(inputClass, "bg-muted")}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            Address
          </label>
          <input
            value={values.address}
            onChange={(event) => set("address", event.target.value)}
            placeholder="House, road, area"
            className={inputClass}
          />
        </div>

        {user.role === "operator" && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Farm / Group name
            </label>
            <input
              value={values.farmName}
              onChange={(event) => set("farmName", event.target.value)}
              placeholder="e.g. Sundarbans Honey Collective"
              className={inputClass}
            />
            {errors.farmName && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
                <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
                {errors.farmName}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-2 border-t border-border pt-5">
        <Button
          type="button"
          variant="ghost"
          size="md"
          className="border border-border"
          onClick={() =>
            setValues({
              name: user.name,
              image: user.image ?? "",
              phone: user.phone ?? "",
              district: user.district ?? "",
              address: user.address ?? "",
              farmName: user.farmName ?? "",
            })
          }
        >
          Reset
        </Button>
        <SubmitButton size="md" disabled={pending}>
          Save Changes
        </SubmitButton>
      </div>
    </form>
  );
}
