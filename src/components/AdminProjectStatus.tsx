"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { Select, useToast } from "@/components/ui";
import {
  PROJECT_STATUSES,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";

export type AdminProjectStatusLabels = {
  changeStatus: string;
  statuses: Record<ProjectCreateStatus, string>;
};

export function AdminProjectStatus({
  projectId,
  status,
  labels,
  feedback,
  action,
}: {
  projectId: string;
  status: ProjectCreateStatus;
  labels: AdminProjectStatusLabels;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
  action: (
    projectId: string,
    status: ProjectCreateStatus,
  ) => Promise<{ ok: boolean }>;
}) {
  const [currentStatus, setCurrentStatus] =
    useState<ProjectCreateStatus>(status);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <Select
      aria-label={labels.changeStatus}
      value={currentStatus}
      disabled={busy}
      className="w-full sm:w-auto"
      onChange={async (event) => {
        const nextStatus = event.target.value as ProjectCreateStatus;
        if (
          busy ||
          nextStatus === currentStatus ||
          !(PROJECT_STATUSES as readonly string[]).includes(nextStatus)
        )
          return;
        const previousStatus = currentStatus;
        setCurrentStatus(nextStatus);
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(projectId, nextStatus),
            show,
            feedback,
          );
          if (ok) {
            router.refresh();
          } else {
            setCurrentStatus(previousStatus);
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      {PROJECT_STATUSES.map((option) => (
        <option key={option} value={option}>
          {labels.statuses[option]}
        </option>
      ))}
    </Select>
  );
}
