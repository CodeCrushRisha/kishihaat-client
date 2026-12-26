"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail, MapPin, Phone, TriangleAlert, UserRound } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/districts";
import { Logo } from "@/components/logo";
import { Button, SubmitButton } from "@/components/ui/button";
import { cn } from "@workspace/ui/lib/utils";

const inputClass =
  "w-full h-11 rounded-lg border border-border bg-background pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green-700";

type Role = "user" | "operator";
type Errors = Partial<
  Record<
    "name" | "email" | "password" | "confirm" | "phone" | "district" | "farmName",
    string
  >
>;

const PASSWORD_RULES = [
  { test: (value: string) => value.length >= 6, label: "At least 6 characters" },
  { test: (value: string) => /[A-Z]/.test(value), label: "One uppercase letter" },
  { test: (value: string) => /[a-z]/.test(value), label: "One lowercase letter" },
];

export function RegisterForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [pending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>("user");
  const [errors, setErrors] = useState<Errors>({});
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    phone: "",
    district: "",
    farmName: "",
  });

  const passwordChecks = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(values.password) })),
    [values.password],
  );

  function set<K extends keyof typeof values>(key: K, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): boolean {
    const nextErrors: Errors = {};
    if (!values.name.trim()) nextErrors.name = "Full name is required.";
    if (!values.email.trim()) nextErrors.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim()))
      nextErrors.email = "Enter a valid email address.";
    if (!values.password) nextErrors.password = "Password is required.";
    else if (values.password.length < 6)
      nextErrors.password = "Password must be at least 6 characters long.";
    else if (!/[A-Z]/.test(values.password))
      nextErrors.password = "Password must contain at least one uppercase letter.";
    else if (!/[a-z]/.test(values.password))
      nextErrors.password = "Password must contain at least one lowercase letter.";
    if (values.confirm !== values.password)
      nextErrors.confirm = "Passwords do not match.";
    if (!values.phone.trim()) nextErrors.phone = "Phone number is required.";
    else if (!/^01[3-9]\d{8}$/.test(values.phone.trim()))
      nextErrors.phone = "Enter a valid Bangladeshi number, e.g. 01712345678.";
    if (!values.district) nextErrors.district = "Please choose your district.";
    if (role === "operator" && !values.farmName.trim())
      nextErrors.farmName = "Farm / group name is required for operators.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    startTransition(async () => {
      const { error } = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        district: values.district,
        address: "",
        ...(role === "operator" ? { farmName: values.farmName.trim() } : {}),
        role,
      });

      if (error) {
        const message =
          error.message && error.message.toLowerCase().includes("already")
            ? "An account with this email already exists. Try logging in instead."
            : error.message || "Could not create your account. Please try again.";
        toast.error(message);
        setErrors({ email: message });
        return;
      }

      toast.success(
        role === "operator"
          ? "Account created! Your operator profile is awaiting admin verification."
          : "Welcome to KrishiHaat! Your account is ready.",
      );
      const target =
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      window.location.href = target;
    });
  }

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Buy fresh harvests or sell your own — straight from the farm.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {/* Account type */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">
              Account type
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: "user" as Role,
                    title: "User (Buyer)",
                    text: "Pre-order harvests for delivery.",
                  },
                  {
                    value: "operator" as Role,
                    title: "Operator (Farmer group)",
                    text: "Sell your harvest by the kilo.",
                  },
                ]
              ).map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "cursor-pointer rounded-lg border p-3.5 transition-colors",
                    role === option.value
                      ? "border-green-700 bg-green-50 dark:bg-green-950/40"
                      : "border-border hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={role === option.value}
                    onChange={() => setRole(option.value)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold text-foreground">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {option.text}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
              Full Name
            </label>
            <div className="relative">
              <UserRound
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="name"
                value={values.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
            {errors.name && <FieldError message={errors.name} />}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
              Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="email"
                type="email"
                value={values.email}
                onChange={(event) => set("email", event.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>
            {errors.email && <FieldError message={errors.email} />}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={(event) => set("password", event.target.value)}
                placeholder="••••••••"
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {errors.password && <FieldError message={errors.password} />}
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {passwordChecks.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    "flex items-center gap-1 text-xs",
                    rule.ok ? "text-green-700" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-3.5 items-center justify-center rounded-full border text-[9px] font-bold",
                      rule.ok
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-border",
                    )}
                  >
                    {rule.ok ? "✓" : ""}
                  </span>
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium text-foreground">
              Confirm Password
            </label>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                value={values.confirm}
                onChange={(event) => set("confirm", event.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            {errors.confirm && <FieldError message={errors.confirm} />}
          </div>

          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-foreground">
              Phone
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="phone"
                inputMode="tel"
                value={values.phone}
                onChange={(event) => set("phone", event.target.value)}
                placeholder="01712345678"
                className={inputClass}
              />
            </div>
            {errors.phone && <FieldError message={errors.phone} />}
          </div>

          <div>
            <label htmlFor="district" className="mb-1.5 block text-sm font-medium text-foreground">
              District
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <select
                id="district"
                value={values.district}
                onChange={(event) => set("district", event.target.value)}
                className={inputClass}
              >
                <option value="">Choose your district…</option>
                {DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>
            {errors.district && <FieldError message={errors.district} />}
          </div>

          {role === "operator" && (
            <div>
              <label htmlFor="farmName" className="mb-1.5 block text-sm font-medium text-foreground">
                Farm / Group Name
              </label>
              <input
                id="farmName"
                value={values.farmName}
                onChange={(event) => set("farmName", event.target.value)}
                placeholder="e.g. Sundarbans Honey Collective"
                className={cn(inputClass, "pl-3")}
              />
              {errors.farmName && <FieldError message={errors.farmName} />}
              <p className="mt-1 text-xs text-muted-foreground">
                New operator accounts must be verified by an admin before you
                can create batches.
              </p>
            </div>
          )}

          <SubmitButton size="lg" className="w-full" disabled={pending}>
            {pending ? "Creating account…" : "Create Account"}
          </SubmitButton>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-green-700 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}
