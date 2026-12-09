import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectCard } from "@/components/ProjectCard";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { listPublishedProjects } from "@/lib/repositories/project-repository";

type PageParams = { params: Promise<{ lang: string }> };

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

export default async function WorksPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const projects = await listPublishedProjects();

  return (
    <div className="page-container flex flex-col gap-8 pt-12 pb-16">
      <h1 id="works-title" className="text-h1 font-semibold text-ink">
        {dictionary.nav.works}
      </h1>
      <ul className="grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard
              project={project}
              featuredLabel={dictionary.home.featuredWorks.featuredLabel}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
