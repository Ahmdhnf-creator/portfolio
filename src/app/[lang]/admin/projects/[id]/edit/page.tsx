import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CreateProjectForm } from "@/components/CreateProjectForm";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import { listCategoryTree } from "@/lib/repositories/category-repository";
import {
  findAdminProject,
  type AdminProject,
} from "@/lib/repositories/project-repository";

import { updateProjectAction } from "./actions";

type PageParams = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminEditProject.title);
}

export default async function EditProjectPage({ params }: PageParams) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();

  let project: AdminProject | null = null;
  try {
    project = await findAdminProject(id);
  } catch {
    notFound();
  }
  if (!project) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, categories] = await Promise.all([
    getDictionary(renderLocale),
    listCategoryTree(),
  ]);

  return (
    <CreateProjectForm
      categories={categories}
      labels={{
        ...dictionary.adminCreateProject,
        title: dictionary.adminEditProject.title,
        submit: dictionary.adminEditProject.submit,
      }}
      feedback={dictionary.adminFeedback}
      action={updateProjectAction.bind(null, project.id)}
      initialProject={{
        title: project.title,
        categoryId: project.categoryId,
        subCategoryId: project.subCategoryId,
        thumbnail: project.thumbnail,
        description: project.description,
        status: project.status,
        featured: project.featured,
      }}
    />
  );
}
