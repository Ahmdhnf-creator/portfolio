import { notFound } from "next/navigation";

import { AdminProjects } from "@/components/AdminProjects";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getAdminLanguage } from "@/lib/admin-language";
import { listArchivedAdminProjects } from "@/lib/repositories/project-repository";

type PageParams = { params: Promise<{ lang: string }> };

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
    />
  );
}
