import type { Locale } from "@/i18n/config";

import type { AdminDashboardOverview } from "@/lib/repositories/admin-dashboard-repository";

export type AdminDashboardLabels = {
  title: string;
  totalProjects: string;
  published: string;
  draft: string;
  archived: string;
  recentProjects: string;
  noRecentProjects: string;
  statuses: {
    Published: string;
    Draft: string;
    Archived: string;
  };
};

function formatCreatedAt(createdAt: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    dateStyle: "medium",
  }).format(createdAt);
}

export function AdminDashboard({
  locale,
  labels,
  overview,
}: {
  locale: Locale;
  labels: AdminDashboardLabels;
  overview: AdminDashboardOverview;
}) {
  const statistics = [
    {
      key: "totalProjects",
      label: labels.totalProjects,
      value: overview.totalProjects,
    },
    { key: "published", label: labels.published, value: overview.published },
    { key: "draft", label: labels.draft, value: overview.draft },
    { key: "archived", label: labels.archived, value: overview.archived },
  ] as const;

  return (
    <section
      aria-labelledby="admin-dashboard-title"
      className="flex flex-col gap-8"
    >
      <header>
        <h1
          id="admin-dashboard-title"
          className="text-h1 font-semibold text-ink dark:text-zinc-100"
        >
          {labels.title}
        </h1>
      </header>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statistics.map((statistic) => (
          <div
            key={statistic.key}
            className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              {statistic.label}
            </dt>
            <dd className="mt-3 text-2xl font-semibold text-ink dark:text-zinc-100">
              {statistic.value}
            </dd>
          </div>
        ))}
      </dl>

      <section
        aria-labelledby="admin-dashboard-recent-title"
        className="flex flex-col gap-4"
      >
        <h2
          id="admin-dashboard-recent-title"
          className="text-h2 font-semibold text-ink dark:text-zinc-100"
        >
          {labels.recentProjects}
        </h2>
        {overview.recentProjects.length === 0 ? (
          <p className="rounded-2xl border border-zinc-200 p-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            {labels.noRecentProjects}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {overview.recentProjects.map((project) => (
              <li
                key={project.id}
                className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="min-w-0">
                  <p className="font-medium break-words text-ink dark:text-zinc-100">
                    {project.title}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {labels.statuses[project.status]}
                  </p>
                </div>
                <time
                  dateTime={project.createdAt.toISOString()}
                  className="shrink-0 text-sm text-zinc-600 dark:text-zinc-400"
                >
                  {formatCreatedAt(project.createdAt, locale)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
