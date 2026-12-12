import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminProjects } from "@/components/AdminProjects";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import { listAdminProjects } from "@/lib/repositories/project-repository";

import { deleteProjectAction } from "./[id]/delete/actions";
import { setProjectFeaturedAction } from "./[id]/featured/actions";
import { setProjectStatusAction } from "./[id]/status/actions";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminProjects.title);
}

export default async function AdminProjectsPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, projects] = await Promise.all([
    getDictionary(renderLocale),
    listAdminProjects(),
  ]);

  return (
    <AdminProjects
      locale={renderLocale}
      labels={dictionary.adminProjects}
      projects={projects}
      deleteLabels={dictionary.adminDeleteProject}
      feedback={dictionary.adminFeedback}
      deleteAction={deleteProjectAction}
      statusAction={setProjectStatusAction}
      featuredAction={setProjectFeaturedAction}
    />
  );
}
