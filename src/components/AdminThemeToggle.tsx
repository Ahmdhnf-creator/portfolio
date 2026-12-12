"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { setAdminTheme } from "@/app/[lang]/admin/theme-actions";

import type { AdminTheme } from "@/lib/admin-theme";

export type AdminThemeToggleLabels = {
  label: string;
  toggle: string;
  light: string;
  dark: string;
};

export function AdminThemeToggle({
  theme,
  labels,
}: {
  theme: AdminTheme;
  labels: AdminThemeToggleLabels;
}) {
  const [currentTheme, setCurrentTheme] = useState(theme);
  const router = useRouter();

  return (
    <div className="flex w-full items-center justify-between gap-3">
      <span className="text-sm font-medium text-ink dark:text-zinc-100">
        {labels.label}
      </span>
      <button
        type="button"
        aria-label={labels.toggle}
        aria-pressed={currentTheme === "dark"}
        onClick={async () => {
          const nextTheme: AdminTheme =
            currentTheme === "dark" ? "light" : "dark";
          try {
            await setAdminTheme(nextTheme);
            setCurrentTheme(nextTheme);
            router.refresh();
          } catch {
            /* preferensi tetap state sebelumnya; no raw error output. */
          }
        }}
        className="w-full rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
      >
        {currentTheme === "dark" ? labels.dark : labels.light}
      </button>
    </div>
  );
}
