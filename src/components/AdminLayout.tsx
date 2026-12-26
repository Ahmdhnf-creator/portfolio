import type { ReactNode } from "react";
import Link from "next/link";

import type { AdminFeedbackMessages } from "@/components/AdminFeedback";
import { AdminLanguageSwitch } from "@/components/AdminLanguageSwitch";
import { AdminLogout, type AdminLogoutLabels } from "@/components/AdminLogout";
import {
  AdminThemeToggle,
  type AdminThemeToggleLabels,
} from "@/components/AdminThemeToggle";
import { ToastProvider } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import type { AdminTheme } from "@/lib/admin-theme";

export type AdminSidebarLabels = {
  menu: string;
  dashboard: string;
  projects: string;
  categories: string;
  archive: string;
  viewPortfolio: string;
  logout: string;
  skipToContent: string;
};

export function AdminLayout({
  locale,
  theme = "light",
  labels,
  logoutLabels,
  themeLabels,
  feedbackLabels,
  children,
}: {
  locale: Locale;
  theme?: AdminTheme;
  labels: AdminSidebarLabels;
  logoutLabels: AdminLogoutLabels;
  themeLabels: AdminThemeToggleLabels;
  feedbackLabels: AdminFeedbackMessages;
  children: ReactNode;
}) {
  const adminRoot = `/${locale}/admin`;
  const linkClasses =
    "block rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100";

  return (
    <div
      className={`${theme === "dark" ? "dark " : ""}min-h-screen bg-surface text-ink dark:bg-zinc-950 dark:text-zinc-100 md:grid md:grid-cols-[15rem_minmax(0,1fr)]`}
    >
      <ToastProvider closeLabel={feedbackLabels.dismiss}>
        <a
          href="#admin-main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none"
        >
          {labels.skipToContent}
        </a>
        <aside className="flex min-h-48 flex-col border-b border-zinc-200 bg-white p-4 md:sticky md:top-0 md:h-screen md:min-h-0 md:border-b-0 md:border-r md:p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-4 flex flex-col gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <AdminThemeToggle
              theme={theme}
              labels={themeLabels}
              feedback={feedbackLabels}
            />
            <div className="flex justify-center">
              <AdminLanguageSwitch locale={locale} feedback={feedbackLabels} />
            </div>
          </div>
          <nav aria-label={labels.menu} className="flex flex-1 flex-col">
            <ul className="flex flex-1 list-none flex-col gap-1">
              <li>
                <Link href={adminRoot} className={linkClasses}>
                  {labels.dashboard}
                </Link>
              </li>
              <li>
                <Link href={`${adminRoot}/projects`} className={linkClasses}>
                  {labels.projects}
                </Link>
              </li>
              <li>
                <Link href={`${adminRoot}/categories`} className={linkClasses}>
                  {labels.categories}
                </Link>
              </li>
              <li>
                <Link href={`${adminRoot}/archive`} className={linkClasses}>
                  {labels.archive}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}`} className={linkClasses}>
                  {labels.viewPortfolio}
                </Link>
              </li>
              <li className="mt-auto border-t border-zinc-200 pt-4">
                <AdminLogout
                  locale={locale}
                  labels={{ ...logoutLabels, logout: labels.logout }}
                  feedback={{
                    success: feedbackLabels.success,
                    failure: feedbackLabels.failure,
                  }}
                />
              </li>
            </ul>
          </nav>
        </aside>
        <main
          id="admin-main-content"
          tabIndex={-1}
          className="min-w-0 p-4 focus:outline-none md:p-8"
        >
          {children}
        </main>
      </ToastProvider>
    </div>
  );
}
