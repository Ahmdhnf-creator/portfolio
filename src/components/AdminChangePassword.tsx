"use client";

import { useState } from "react";

import { ADMIN_FEEDBACK_DURATION_MS } from "@/components/AdminFeedback";
import { useToast } from "@/components/ui";

export type AdminChangePasswordLabels = {
  title: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  submit: string;
  passwordUpdated: string;
  currentPasswordIncorrect: string;
  passwordMismatch: string;
  passwordRequired: string;
  passwordInvalid: string;
};

type ChangePasswordResult = {
  ok: boolean;
  reason?: string;
};

export function AdminChangePassword({
  labels,
  action,
}: {
  labels: AdminChangePasswordLabels;
  action: (formData: FormData) => Promise<ChangePasswordResult>;
}) {
  const [feedback, setFeedback] = useState<"idle" | "sent" | "invalid">("idle");
  const [errorLabel, setErrorLabel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const show = useToast().show;

  return (
    <section
      aria-labelledby="admin-change-password-title"
      className="flex max-w-2xl flex-col gap-4"
    >
      <h2
        id="admin-change-password-title"
        className="text-h2 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.title}
      </h2>
      <form
        className="flex w-full flex-col gap-4 sm:max-w-md"
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const form = event.currentTarget;
          setBusy(true);
          setFeedback("idle");
          setErrorLabel(null);
          try {
            const result = await action(new FormData(form));
            if (result.ok) {
              setFeedback("sent");
              form.reset();
              show({
                message: labels.passwordUpdated,
                tone: "success",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
            } else {
              const message =
                result.reason === "currentPassword"
                  ? labels.currentPasswordIncorrect
                  : result.reason === "mismatch"
                    ? labels.passwordMismatch
                    : result.reason === "required"
                      ? labels.passwordRequired
                      : labels.passwordInvalid;
              setFeedback("invalid");
              setErrorLabel(message);
              show({
                message,
                tone: "error",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
            }
          } catch {
            setFeedback("invalid");
            setErrorLabel(labels.passwordInvalid); // no raw error output.
            show({
              message: labels.passwordInvalid,
              tone: "error",
              durationMs: ADMIN_FEEDBACK_DURATION_MS,
            });
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-current-password"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.currentPassword}
          </label>
          <input
            id="admin-current-password"
            name="currentPassword"
            type="password"
            required
            aria-required="true"
            aria-invalid={feedback === "invalid" ? true : undefined}
            aria-describedby={
              feedback === "invalid" ? "admin-change-password-error" : undefined
            }
            autoComplete="current-password"
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-new-password"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.newPassword}
          </label>
          <input
            id="admin-new-password"
            name="newPassword"
            type="password"
            required
            aria-required="true"
            aria-invalid={feedback === "invalid" ? true : undefined}
            aria-describedby={
              feedback === "invalid" ? "admin-change-password-error" : undefined
            }
            autoComplete="new-password"
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="admin-confirm-password"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.confirmPassword}
          </label>
          <input
            id="admin-confirm-password"
            name="confirmPassword"
            type="password"
            required
            aria-required="true"
            aria-invalid={feedback === "invalid" ? true : undefined}
            aria-describedby={
              feedback === "invalid" ? "admin-change-password-error" : undefined
            }
            autoComplete="new-password"
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:ring-zinc-100"
        >
          {labels.submit}
        </button>
      </form>
      {feedback === "sent" ? (
        <p
          id="admin-change-password-status"
          role="status"
          className="text-sm text-zinc-600 dark:text-zinc-300"
        >
          {labels.passwordUpdated}
        </p>
      ) : null}
      {feedback === "invalid" && errorLabel ? (
        <p
          id="admin-change-password-error"
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {errorLabel}
        </p>
      ) : null}
    </section>
  );
}
