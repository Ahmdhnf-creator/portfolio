"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { Button, ConfirmDialog, useToast } from "@/components/ui";

export type AdminDeleteProjectLabels = {
  action: string;
  title: string;
  message: string;
  cancel: string;
  confirm: string;
};

export function AdminDeleteProject({
  projectId,
  labels,
  feedback,
  action,
}: {
  projectId: string;
  labels: AdminDeleteProjectLabels;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
  action: (projectId: string) => Promise<{ ok: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <>
      <Button
        type="button"
        variant="danger"
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto"
      >
        {labels.action}
      </Button>
      <ConfirmDialog
        open={open}
        tone="danger"
        busy={busy}
        title={labels.title}
        message={labels.message}
        confirmLabel={labels.confirm}
        cancelLabel={labels.cancel}
        onCancel={() => {
          if (!busy) setOpen(false);
        }}
        onConfirm={async () => {
          if (busy) return;
          setBusy(true);
          try {
            const ok = await runAdminMutation(
              () => action(projectId),
              show,
              feedback,
            );
            if (ok) {
              setOpen(false);
              router.refresh();
            }
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}
