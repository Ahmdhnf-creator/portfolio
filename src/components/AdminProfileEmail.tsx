"use client";

import { useState } from "react";

import { ADMIN_FEEDBACK_DURATION_MS } from "@/components/AdminFeedback";
import { useToast } from "@/components/ui";

export type AdminProfileEmailLabels = {
  email: string;
  currentEmail: string;
  newEmail: string;
  requestVerification: string;
  emailVerificationSent: string;
  emailInvalid: string;
};

export function AdminProfileEmail({
  email,
  labels,
  action,
}: {
  email: string;
  labels: AdminProfileEmailLabels;
  action: (formData: FormData) => Promise<{
    ok: boolean;
    verificationSent?: boolean;
  }>;
}) {
  const [feedback, setFeedback] = useState<"idle" | "sent" | "invalid">("idle");
  const [busy, setBusy] = useState(false);
  const show = useToast().show;

  return (
    <section
      aria-labelledby="admin-profile-email-title"
      className="flex max-w-2xl flex-col gap-4"
    >
      <h2
        id="admin-profile-email-title"
        className="text-h2 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.email}
      </h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        {labels.currentEmail}: <span className="break-all">{email}</span>
      </p>
      <form
        className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          setBusy(true);
          setFeedback("idle");
          try {
            const result = await action(new FormData(event.currentTarget));
            const nextFeedback = !result.ok
              ? "invalid"
              : result.verificationSent === false
                ? "idle"
                : "sent";
            setFeedback(nextFeedback);
            if (nextFeedback === "sent") {
              show({
                message: labels.emailVerificationSent,
                tone: "success",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
            } else if (nextFeedback === "invalid") {
              show({
                message: labels.emailInvalid,
                tone: "error",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
            }
          } catch {
            setFeedback("invalid"); // no raw provider error output.
            show({
              message: labels.emailInvalid,
              tone: "error",
              durationMs: ADMIN_FEEDBACK_DURATION_MS,
            });
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="flex w-full flex-1 flex-col gap-1.5">
          <label
            htmlFor="admin-profile-email"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.newEmail}
          </label>
          <input
            id="admin-profile-email"
            name="email"
            type="email"
            required
            aria-required="true"
            aria-describedby={
              feedback === "sent"
                ? "admin-profile-email-status"
                : feedback === "invalid"
                  ? "admin-profile-email-error"
                  : undefined
            }
            autoComplete="email"
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="w-full rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        >
          {labels.requestVerification}
        </button>
      </form>
      {feedback === "sent" ? (
        <p
          id="admin-profile-email-status"
          role="status"
          className="text-sm text-zinc-600 dark:text-zinc-300"
        >
          {labels.emailVerificationSent}
        </p>
      ) : null}
      {feedback === "invalid" ? (
        <p
          id="admin-profile-email-error"
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {labels.emailInvalid}
        </p>
      ) : null}
    </section>
  );
}
