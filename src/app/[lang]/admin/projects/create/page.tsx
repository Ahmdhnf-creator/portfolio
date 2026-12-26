import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CreateProjectForm } from "@/components/CreateProjectForm";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import { listCategoryTree } from "@/lib/repositories/category-repository";

import { createProjectAction } from "./actions";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminCreateProject.title);
}

export default async function CreateProjectPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, categories] = await Promise.all([
    getDictionary(renderLocale),
    listCategoryTree(),
  ]);

  return (
    <CreateProjectForm
      categories={categories}
      labels={dictionary.adminCreateProject}
      feedback={dictionary.adminFeedback}
      action={createProjectAction}
    />
  );
}
