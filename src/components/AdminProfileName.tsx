"use client";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { useToast } from "@/components/ui";

export type AdminProfileNameLabels = {
  title: string;
  name: string;
  save: string;
};

export function AdminProfileName({
  name,
  labels,
  action,
  feedback,
}: {
  name: string;
  labels: AdminProfileNameLabels;
  action: (formData: FormData) => void | Promise<void>;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
}) {
  const show = useToast().show;

  return (
    <section
      aria-labelledby="admin-profile-title"
      className="flex flex-col gap-6"
    >
      <h1
        id="admin-profile-title"
        className="text-h1 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.title}
      </h1>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          await runAdminMutation(() => action(formData), show, feedback);
        }}
        className="flex w-full max-w-2xl flex-col gap-4 sm:flex-row sm:items-end"
      >
        <div className="flex w-full flex-1 flex-col gap-1.5">
          <label
            htmlFor="admin-profile-name"
            className="text-sm font-medium text-ink dark:text-zinc-100"
          >
            {labels.name}
          </label>
          <input
            id="admin-profile-name"
            name="name"
            type="text"
            required
            aria-required="true"
            defaultValue={name}
            className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-ink transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-400 dark:focus-visible:ring-zinc-100"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none sm:w-auto dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:ring-zinc-100"
        >
          {labels.save}
        </button>
      </form>
    </section>
  );
}
