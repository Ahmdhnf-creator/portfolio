import Link from "next/link";

import type { Locale } from "@/i18n/config";

import type { AdminProject } from "@/lib/repositories/project-repository";
import type { AdminFeedbackMessages } from "@/components/AdminFeedback";
import {
  AdminDeleteProject,
  type AdminDeleteProjectLabels,
} from "@/components/AdminDeleteProject";
import { AdminProjectFeatured } from "@/components/AdminProjectFeatured";
import {
  AdminProjectRestore,
  type AdminProjectRestoreLabels,
} from "@/components/AdminProjectRestore";
import { AdminProjectStatus } from "@/components/AdminProjectStatus";
import { buttonClasses } from "@/components/ui";
import type { ProjectCreateStatus } from "@/lib/create-project-validation";

export type AdminProjectsLabels = {
  title: string;
  create: string;
  edit: string;
  changeStatus: string;
  name: string;
  status: string;
  category: string;
  subCategory: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  featured: string;
  notFeatured: string;
  noProjects: string;
  statuses: {
    Draft: string;
    Published: string;
    Archived: string;
  };
};

function renderedValue(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  const normalized = trimmed.toLowerCase();
  if (
    trimmed === "" ||
    trimmed === "[...]" ||
    normalized === "null" ||
    normalized === "unavailable"
  )
    return null;
  return trimmed;
}

function formatDate(
  value: Date | null,
  locale: Locale,
): { dateTime: string; label: string } | null {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return null;
  return {
    dateTime: value.toISOString(),
    label: new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(value),
  };
}

export function AdminProjects({
  locale,
  labels,
  projects,
  deleteLabels,
  feedback,
  deleteAction,
  statusAction,
  featuredAction,
  restoreLabels,
  restoreAction,
}: {
  locale: Locale;
  labels: AdminProjectsLabels;
  projects: AdminProject[];
  deleteLabels?: AdminDeleteProjectLabels;
  feedback?: Pick<AdminFeedbackMessages, "success" | "failure">;
  deleteAction?: (projectId: string) => Promise<{ ok: boolean }>;
  statusAction?: (
    projectId: string,
    status: ProjectCreateStatus,
  ) => Promise<{ ok: boolean }>;
  featuredAction?: (
    projectId: string,
    featured: boolean,
  ) => Promise<{ ok: boolean }>;
  restoreLabels?: AdminProjectRestoreLabels;
  restoreAction?: (
    projectId: string,
    status: "Draft" | "Published",
  ) => Promise<{ ok: boolean }>;
}) {
  const createLabel = renderedValue(labels.create);
  return (
    <section
      aria-labelledby="admin-projects-title"
      className="flex flex-col gap-6"
    >
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1
          id="admin-projects-title"
          className="text-h1 font-semibold text-ink dark:text-zinc-100"
        >
          {labels.title}
        </h1>
        {createLabel ? (
          <Link
            href={`/${locale}/admin/projects/create`}
            className={buttonClasses("primary", "md", "w-full sm:w-auto")}
          >
            {createLabel}
          </Link>
        ) : null}
      </div>

      {projects.length === 0 ? (
        <p className="rounded-2xl border border-zinc-200 p-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {labels.noProjects}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {projects.map((project) => {
            const title = renderedValue(project.title);
            const description = renderedValue(project.description);
            const categoryName = renderedValue(project.category?.name ?? null);
            const subCategoryName = renderedValue(
              project.subCategory?.name ?? null,
            );
            const createdAt = formatDate(project.createdAt ?? null, locale);
            const updatedAt = formatDate(project.updatedAt ?? null, locale);
            const statusLabel = (
              ["Draft", "Published", "Archived"] as const
            ).includes(project.status)
              ? renderedValue(labels.statuses[project.status])
              : null;
            const editLabel = renderedValue(labels.edit);
            const editHref = renderedValue(project.id)
              ? `/${locale}/admin/projects/${project.id}/edit`
              : null;
            const renderedProjectId = renderedValue(project.id);
            const changeStatusLabel = renderedValue(labels.changeStatus);
            const canChangeStatus = Boolean(
              renderedProjectId &&
              statusAction &&
              feedback &&
              changeStatusLabel &&
              statusLabel,
            );
            const featuredLabel = renderedValue(labels.featured);
            const canToggleFeatured = Boolean(
              renderedProjectId &&
              featuredAction &&
              feedback &&
              featuredLabel &&
              project.status === "Published" &&
              typeof project.featured === "boolean",
            );
            const canRestore = Boolean(
              renderedProjectId &&
              restoreAction &&
              restoreLabels &&
              feedback &&
              project.status === "Archived" &&
              renderedValue(restoreLabels.restore) &&
              renderedValue(restoreLabels.restoreStatus),
            );
            const canDelete = Boolean(
              renderedProjectId &&
              deleteLabels &&
              feedback &&
              deleteAction &&
              renderedValue(deleteLabels.action) &&
              renderedValue(deleteLabels.title) &&
              renderedValue(deleteLabels.message) &&
              renderedValue(deleteLabels.cancel) &&
              renderedValue(deleteLabels.confirm),
            );
            return (
              <li key={project.id} className="w-full">
                <details className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
                  <summary className="cursor-pointer rounded-xl focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:focus-visible:ring-zinc-100">
                    <span className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      {title ? (
                        <span className="min-w-0 break-words font-semibold text-ink dark:text-zinc-100">
                          {title}
                        </span>
                      ) : null}
                      {statusLabel ? (
                        <span className="shrink-0 rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                          {statusLabel}
                        </span>
                      ) : null}
                    </span>
                  </summary>
                  <dl className="mt-4 grid gap-4 text-sm lg:grid-cols-2">
                    {title ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.name}
                        </dt>
                        <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                          {title}
                        </dd>
                      </div>
                    ) : null}
                    {statusLabel ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.status}
                        </dt>
                        <dd className="mt-1 text-ink dark:text-zinc-100">
                          {statusLabel}
                        </dd>
                      </div>
                    ) : null}
                    {categoryName ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.category}
                        </dt>
                        <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                          {categoryName}
                        </dd>
                      </div>
                    ) : null}
                    {subCategoryName ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.subCategory}
                        </dt>
                        <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                          {subCategoryName}
                        </dd>
                      </div>
                    ) : null}
                    {description ? (
                      <div className="lg:col-span-2">
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.description}
                        </dt>
                        <dd className="mt-1 break-words whitespace-pre-wrap text-ink dark:text-zinc-100">
                          {description}
                        </dd>
                      </div>
                    ) : null}
                    {createdAt ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.createdAt}
                        </dt>
                        <dd className="mt-1 text-ink dark:text-zinc-100">
                          <time dateTime={createdAt.dateTime}>
                            {createdAt.label}
                          </time>
                        </dd>
                      </div>
                    ) : null}
                    {updatedAt ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.updatedAt}
                        </dt>
                        <dd className="mt-1 text-ink dark:text-zinc-100">
                          <time dateTime={updatedAt.dateTime}>
                            {updatedAt.label}
                          </time>
                        </dd>
                      </div>
                    ) : null}
                    {typeof project.featured === "boolean" ? (
                      <div>
                        <dt className="text-zinc-600 dark:text-zinc-400">
                          {labels.featured}
                        </dt>
                        <dd className="mt-1 text-ink dark:text-zinc-100">
                          {project.featured
                            ? labels.featured
                            : labels.notFeatured}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                  {canRestore && restoreAction && restoreLabels && feedback ? (
                    <div className="mt-4">
                      <AdminProjectRestore
                        projectId={project.id}
                        labels={restoreLabels}
                        feedback={feedback}
                        action={restoreAction}
                      />
                    </div>
                  ) : null}
                  {(editLabel && editHref) ||
                  canDelete ||
                  canChangeStatus ||
                  canToggleFeatured ? (
                    <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
                      {canChangeStatus &&
                      statusAction &&
                      feedback &&
                      changeStatusLabel ? (
                        <AdminProjectStatus
                          projectId={project.id}
                          status={project.status}
                          labels={{
                            changeStatus: changeStatusLabel,
                            statuses: labels.statuses,
                          }}
                          feedback={feedback}
                          action={statusAction}
                        />
                      ) : null}
                      {canToggleFeatured &&
                      featuredAction &&
                      feedback &&
                      featuredLabel ? (
                        <AdminProjectFeatured
                          projectId={project.id}
                          featured={project.featured}
                          label={featuredLabel}
                          feedback={feedback}
                          action={featuredAction}
                        />
                      ) : null}
                      {editLabel && editHref ? (
                        <Link
                          href={editHref}
                          className={buttonClasses(
                            "secondary",
                            "md",
                            "w-full sm:w-auto",
                          )}
                        >
                          {editLabel}
                        </Link>
                      ) : null}
                      {canDelete && deleteLabels && feedback && deleteAction ? (
                        <AdminDeleteProject
                          projectId={project.id}
                          labels={deleteLabels}
                          feedback={feedback}
                          action={deleteAction}
                        />
                      ) : null}
                    </div>
                  ) : null}
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
