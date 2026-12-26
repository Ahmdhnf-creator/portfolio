"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { Button, Select, useToast } from "@/components/ui";

export type AdminProjectRestoreLabels = {
  restore: string;
  restoreStatus: string;
  statuses: {
    Draft: string;
    Published: string;
  };
};

const RESTORE_STATUSES = ["Draft", "Published"] as const;
type RestoreStatus = (typeof RESTORE_STATUSES)[number];

export function AdminProjectRestore({
  projectId,
  labels,
  feedback,
  action,
}: {
  projectId: string;
  labels: AdminProjectRestoreLabels;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
  action: (
    projectId: string,
    status: RestoreStatus,
  ) => Promise<{ ok: boolean }>;
}) {
  const [status, setStatus] = useState<RestoreStatus>("Draft"); // default aman (task 011).
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <form
      className="flex w-full flex-col gap-2 sm:flex-row sm:items-center"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        if (!(RESTORE_STATUSES as readonly string[]).includes(status)) return;
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(projectId, status),
            show,
            feedback,
          );
          if (ok) router.refresh();
        } finally {
          setBusy(false);
        }
      }}
    >
      <Select
        name="status"
        aria-label={labels.restoreStatus}
        value={status}
        disabled={busy}
        className="w-full sm:w-auto"
        onChange={(event) => setStatus(event.target.value as RestoreStatus)}
      >
        {RESTORE_STATUSES.map((option) => (
          <option key={option} value={option}>
            {labels.statuses[option]}
          </option>
        ))}
      </Select>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {labels.restore}
      </Button>
    </form>
  );
}
