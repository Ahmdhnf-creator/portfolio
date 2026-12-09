import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectCard } from "@/components/ProjectCard";
import { buttonClasses, Select } from "@/components/ui";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { listCategoryTree } from "@/lib/repositories/category-repository";
import { listPublishedProjects } from "@/lib/repositories/project-repository";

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
  const categoryId = queryId(query.categoryId);
  const subCategoryId = queryId(query.subCategoryId);
  const [projects, categories] = await Promise.all([
    listPublishedProjects({ categoryId, subCategoryId }),
    listCategoryTree(),
  ]);
  const filters = dictionary.works.filters;

  return (
    <div className="page-container flex flex-col gap-8 pt-12 pb-16">
      <h1 id="works-title" className="text-h1 font-semibold text-ink">
        {dictionary.nav.works}
      </h1>

      <form
        method="get"
        action={`/${lang}/works`}
        aria-label={filters.label}
        className="grid gap-4 rounded-2xl border border-zinc-200 bg-surface p-4 shadow-sm shadow-black/5 sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="works-category"
            className="text-sm font-medium text-ink"
          >
            {filters.category}
          </label>
          <Select
            id="works-category"
            name="categoryId"
            value={categoryId ?? ""}
          >
            <option value="">{filters.allCategories}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="works-subcategory"
            className="text-sm font-medium text-ink"
          >
            {filters.subCategory}
          </label>
          <Select
            id="works-subcategory"
            name="subCategoryId"
            value={subCategoryId ?? ""}
          >
            <option value="">{filters.allSubCategories}</option>
            {categories.map((category) => (
              <optgroup key={category.id} label={category.name}>
                {category.subCategories.map((subCategory) => (
                  <option key={subCategory.id} value={subCategory.id}>
                    {subCategory.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-2">
          <button type="submit" className={buttonClasses("primary", "md")}>
            {filters.apply}
          </button>
          <a
            href={`/${lang}/works`}
            className={buttonClasses("secondary", "md")}
          >
            {filters.reset}
          </a>
        </div>
      </form>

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
