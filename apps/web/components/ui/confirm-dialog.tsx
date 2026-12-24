"use client";

import { useState, useTransition, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { Button, cnButton } from "@/components/ui/button";
import { cn } from "@workspace/ui/lib/utils";

/**
 * Confirmation modal used before any delete / cancel action.
 * Renders its own trigger button and runs `onConfirm` (return false keeps it open).
 */
export function ConfirmButton({
  title,
  message,
  confirmLabel = "Confirm",
  variant = "danger",
  onConfirm,
  children,
  className,
  disabled,
}: {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  variant?: "danger" | "primary";
  onConfirm: () => Promise<boolean> | boolean;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const shouldClose = await onConfirm();
      if (shouldClose !== false) setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled || pending}
        onClick={() => setOpen(true)}
        className={cnButton(variant === "danger" ? "danger" : "primary", "sm", className)}
      >
        {children}
      </button>

      {open && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          onClick={() => !pending && setOpen(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full",
                  variant === "danger"
                    ? "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                    : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
                )}
              >
                <TriangleAlert className="size-5" aria-hidden />
              </span>
              <div>
                <h2 id="confirm-dialog-title" className="text-base font-semibold text-foreground">
                  {title}
                </h2>
                <div className="mt-1 text-sm text-muted-foreground">{message}</div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className={cnButton("ghost", "md", "border border-border")}
              >
                Cancel
              </button>
              <Button variant={variant === "danger" ? "danger" : "primary"} onClick={confirm} disabled={pending}>
                {pending ? "Working…" : confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
