import { notFound } from "next/navigation";

import { AdminCategories } from "@/components/AdminCategories";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getAdminLanguage } from "@/lib/admin-language";
import { listCategoryTree } from "@/lib/repositories/category-repository";

import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "./actions";

type PageParams = { params: Promise<{ lang: string }> };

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
    />
  );
}
