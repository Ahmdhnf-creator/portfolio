"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { Switch, useToast } from "@/components/ui";

export function AdminProjectFeatured({
  projectId,
  featured,
  label,
  feedback,
  action,
}: {
  projectId: string;
  featured: boolean;
  label: string;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
  action: (projectId: string, featured: boolean) => Promise<{ ok: boolean }>;
}) {
  const [currentFeatured, setCurrentFeatured] = useState(featured);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <Switch
      name="featured"
      value="true"
      checked={currentFeatured}
      disabled={busy}
      label={label}
      className="w-full sm:w-auto"
      onCheckedChange={async (nextFeatured) => {
        if (busy || nextFeatured === currentFeatured) return;
        const previousFeatured = currentFeatured;
        setCurrentFeatured(nextFeatured);
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(projectId, nextFeatured),
            show,
            feedback,
          );
          if (ok) {
            router.refresh();
          } else {
            setCurrentFeatured(previousFeatured);
          }
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}
