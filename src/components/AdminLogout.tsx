"use client";

import { useState } from "react";
import { isRedirectError } from "next/dist/client/components/redirect-error";

import { logoutAdmin } from "@/app/[lang]/admin/logout/actions";
import {
  ADMIN_FEEDBACK_DURATION_MS,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { ConfirmDialog, useToast } from "@/components/ui";

export type AdminLogoutLabels = {
  logout: string;
  title: string;
  message: string;
  cancel: string;
};

export function AdminLogout({
  locale,
  labels,
  feedback,
}: {
  locale: string;
  labels: AdminLogoutLabels;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const show = useToast().show;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
      >
        {labels.logout}
      </button>
      <ConfirmDialog
        open={open}
        title={labels.title}
        message={labels.message}
        confirmLabel={labels.logout}
        cancelLabel={labels.cancel}
        busy={busy}
        onCancel={() => {
          if (!busy) setOpen(false);
        }}
        onConfirm={async () => {
          if (busy) return;
          setBusy(true);
          try {
            await logoutAdmin(locale);
            show({
              message: feedback.success,
              tone: "success",
              durationMs: ADMIN_FEEDBACK_DURATION_MS,
            });
          } catch (error) {
            if (isRedirectError(error)) {
              show({
                message: feedback.success,
                tone: "success",
                durationMs: ADMIN_FEEDBACK_DURATION_MS,
              });
              throw error; // Next.js navigation; no raw error output.
            }
            show({
              message: feedback.failure,
              tone: "error",
              durationMs: ADMIN_FEEDBACK_DURATION_MS,
            }); // no raw provider/DB error output.
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}
