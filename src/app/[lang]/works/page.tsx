import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectCard } from "@/components/ProjectCard";
import {
  WorksCategoryNav,
  type WorksCategoryTile,
} from "@/components/WorksCategoryNav";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { listCategoryTree } from "@/lib/repositories/category-repository";
import { listPublishedProjects } from "@/lib/repositories/project-repository";
import {
  WORKS_CATEGORY_ORDER,
  matchWorksCategories,
  selectWorksCategory,
  type WorksCategoryKey,
} from "@/lib/works-categories";

type PageParams = {
  params: Promise<{ lang: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined | null>>;
};

function queryId(value: unknown): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.trim() !== "" ? raw.trim() : undefined;
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return createPageMetadata({
    locale: lang,
    title: dictionary.nav.works,
    description: dictionary.home.sections.featuredWorks,
    path: `/${lang}/works`,
  });
}

async function WorksResults({ params, searchParams }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const query = (await searchParams) ?? {};
  const requestedCategoryId = queryId(query.categoryId);
  const categories = await listCategoryTree();
  const matched = matchWorksCategories(categories);
  const selectedKey = selectWorksCategory(matched, requestedCategoryId);

  const projectsByKey = Object.fromEntries(
    await Promise.all(
      WORKS_CATEGORY_ORDER.map(async (key: WorksCategoryKey) => {
        const category = matched[key];
        const projects = category
          ? await listPublishedProjects({ categoryId: category.id })
          : [];
        return [key, projects] as const;
      }),
    ),
  ) as Record<
    WorksCategoryKey,
    Awaited<ReturnType<typeof listPublishedProjects>>
  >;

  const fallbackLabels: Record<WorksCategoryKey, string> = {
    graphicDesign: dictionary.works.categories.graphicDesign,
    webDevelopment: dictionary.works.categories.webDevelopment,
    uiDesign: dictionary.works.categories.uiDesign,
  };

  const tiles: WorksCategoryTile[] = WORKS_CATEGORY_ORDER.map((key) => {
    const category = matched[key];
    return {
      key,
      label: category?.name ?? fallbackLabels[key],
      href: category ? `/${lang}/works?categoryId=${category.id}` : null,
      count: projectsByKey[key]?.length ?? 0,
      active: key === selectedKey,
      available: Boolean(category),
    };
  });

  const projects = projectsByKey[selectedKey] ?? [];

  return (
    <div className="page-container flex flex-col gap-8 pt-12 pb-16">
      <h1
        id="works-title"
        className="font-display text-h1 font-semibold text-ink uppercase"
      >
        {dictionary.nav.works}
      </h1>

      <WorksCategoryNav
        label={dictionary.works.categories.label}
        tiles={tiles}
      />

      {projects.length > 0 ? (
        <ul className="grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectCard
                project={project}
                featuredLabel={dictionary.home.featuredWorks.featuredLabel}
                closeLabel={dictionary.works.modal.close}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-zinc-200 p-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {dictionary.works.categories.empty}
        </p>
      )}
    </div>
  );
}

export default function WorksPage(props: PageParams) {
  return (
    <Suspense fallback={null}>
      <WorksResults {...props} />
    </Suspense>
  );
}
