import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminProjects } from "@/components/AdminProjects";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import { listArchivedAdminProjects } from "@/lib/repositories/project-repository";

import { restoreArchivedProjectAction } from "../projects/[id]/restore/actions";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminArchive.title);
}

export default async function AdminArchivePage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, projects] = await Promise.all([
    getDictionary(renderLocale),
    listArchivedAdminProjects(),
  ]);

  return (
    <AdminProjects
      locale={renderLocale}
      labels={{
        ...dictionary.adminProjects,
        title: dictionary.adminArchive.title,
        create: "",
        noProjects: dictionary.adminArchive.empty,
      }}
      projects={projects}
      feedback={dictionary.adminFeedback}
      restoreLabels={{
        restore: dictionary.adminArchive.restore,
        restoreStatus: dictionary.adminArchive.restoreStatus,
        statuses: {
          Draft: dictionary.adminProjects.statuses.Draft,
          Published: dictionary.adminProjects.statuses.Published,
        },
      }}
      restoreAction={restoreArchivedProjectAction}
    />
  );
}
