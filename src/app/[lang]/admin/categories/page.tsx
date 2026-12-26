import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminCategories } from "@/components/AdminCategories";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import { listCategoryTree } from "@/lib/repositories/category-repository";

import {
  createCategoryAction,
  createSubCategoryAction,
  deleteCategoryAction,
  deleteSubCategoryAction,
  moveSubCategoryAction,
  updateCategoryAction,
  updateSubCategoryAction,
} from "./actions";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminCategories.title);
}

export default async function AdminCategoriesPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, categories] = await Promise.all([
    getDictionary(renderLocale),
    listCategoryTree(),
  ]);

  return (
    <AdminCategories
      labels={dictionary.adminCategories}
      categories={categories}
      feedback={dictionary.adminFeedback}
      createAction={createCategoryAction}
      updateAction={updateCategoryAction}
      deleteAction={deleteCategoryAction}
      createSubCategoryAction={createSubCategoryAction}
      updateSubCategoryAction={updateSubCategoryAction}
      deleteSubCategoryAction={deleteSubCategoryAction}
      moveSubCategoryAction={moveSubCategoryAction}
    />
  );
}
