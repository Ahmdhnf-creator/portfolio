"use client";

import { useState } from "react";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { useToast } from "@/components/ui";

export type AdminProfilePhotoLabels = {
  photo: string;
  photoAlt: string;
  choosePhoto: string;
  uploadPhoto: string;
};

function photoSrc(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  if (trimmed === "" || trimmed === "[...]") return null;
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:"
      ? trimmed
      : null;
  } catch {
    return null;
  }
}

export function AdminProfilePhoto({
  photo,
  labels,
  action,
  feedback,
}: {
  photo: string | null;
  labels: AdminProfilePhotoLabels;
  action: (formData: FormData) => void | Promise<void>;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
}) {
  const src = photoSrc(photo);
  const show = useToast().show;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const visibleSrc = src !== null && failedSrc !== src ? src : null;

  return (
    <section
      aria-labelledby="admin-profile-photo-title"
      className="flex max-w-2xl flex-col gap-4"
    >
      <h2
        id="admin-profile-photo-title"
        className="text-h2 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.photo}
      </h2>
      {visibleSrc ? (
        <img
          src={visibleSrc}
          alt={labels.photoAlt}
          onError={() => setFailedSrc(visibleSrc)}
          className="h-28 w-28 rounded-2xl border border-zinc-200 object-cover dark:border-zinc-800"
        />
      ) : null}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const formData = new FormData(form);
          if (await runAdminMutation(() => action(formData), show, feedback)) {
            form.reset();
          }
        }}
        className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex w-full flex-1 flex-col gap-1.5">
          <label
            htmlFor="admin-profile-photo"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.choosePhoto}
          </label>
          <input
            id="admin-profile-photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        >
          {labels.uploadPhoto}
        </button>
      </form>
    </section>
  );
}
