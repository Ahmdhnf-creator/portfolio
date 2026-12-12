import { notFound } from "next/navigation";

import { CreateProjectForm } from "@/components/CreateProjectForm";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getAdminLanguage } from "@/lib/admin-language";
import { listCategoryTree } from "@/lib/repositories/category-repository";

import { createProjectAction } from "./actions";

type PageParams = { params: Promise<{ lang: string }> };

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
